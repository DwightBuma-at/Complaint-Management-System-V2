import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Complaint } from '../types/complaint';

function formatGeneratedTimestamp(date: Date): string {
  return date.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function getStatusLabel(status: Complaint['status']): string {
  return status === 'REJECTED' ? 'Rejected' : 'Completed';
}

export function parseComplaintDate(timestamp: string): Date | null {
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function filterLogsByDateRange(
  logs: Complaint[],
  fromDate: string,
  toDate: string
): Complaint[] {
  const from = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
  const to = toDate ? new Date(`${toDate}T23:59:59.999`) : null;

  return logs.filter((log) => {
    const logDate = parseComplaintDate(log.timestamp);
    if (!logDate) return true;
    if (from && logDate < from) return false;
    if (to && logDate > to) return false;
    return true;
  });
}

function formatRangeLabel(fromDate: string, toDate: string): string {
  if (fromDate && toDate) return `${fromDate} to ${toDate}`;
  if (fromDate) return `From ${fromDate}`;
  if (toDate) return `Up to ${toDate}`;
  return 'All dates';
}

export function downloadReportLogsPdf(
  logs: Complaint[],
  fromDate: string,
  toDate: string
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const generatedAt = formatGeneratedTimestamp(new Date());
  const rangeLabel = formatRangeLabel(fromDate, toDate);
  const completedCount = logs.filter((l) => l.status !== 'REJECTED').length;
  const rejectedCount = logs.filter((l) => l.status === 'REJECTED').length;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('Davao City District — Complaint Management System', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Report Logs (${rangeLabel})`, 40, 58);
  doc.text(`Generated: ${generatedAt}`, 40, 72);

  // Summary line
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total: ${logs.length}    |    Completed: ${completedCount}    |    Rejected: ${rejectedCount}`,
    40,
    92
  );

  // Table
  autoTable(doc, {
    startY: 104,
    margin: { left: 40, right: 40 },
    head: [
      [
        'Complaint ID',
        'Timestamp',
        'Resident',
        'District',
        'Complaint Type',
        'Status',
        'Details / Remarks',
      ],
    ],
    body: logs.map((log) => {
      const details = log.rejectionReason
        ? `${log.description}\nRejection reason: ${log.rejectionReason}`
        : log.description;
      return [
        log.id,
        log.timestamp,
        log.residentName,
        log.barangay,
        log.complaintType,
        getStatusLabel(log.status),
        details,
      ];
    }),
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 6,
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.5,
      valign: 'top',
    },
    headStyles: {
      fillColor: [11, 21, 40],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 68, fontStyle: 'bold' },
      1: { cellWidth: 105 },
      2: { cellWidth: 95 },
      3: { cellWidth: 105 },
      4: { cellWidth: 95 },
      5: { cellWidth: 62 },
      6: { cellWidth: 'auto' },
    },
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`report-logs-${dateStamp}.pdf`);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function printReportLogs(
  logs: Complaint[],
  fromDate: string,
  toDate: string
): void {
  const printWindow = window.open('', '_blank', 'width=1024,height=720');
  if (!printWindow) return;

  const generatedAt = formatGeneratedTimestamp(new Date());
  const rangeLabel = formatRangeLabel(fromDate, toDate);
  const completedCount = logs.filter((l) => l.status !== 'REJECTED').length;
  const rejectedCount = logs.filter((l) => l.status === 'REJECTED').length;

  const rowsHtml = logs
    .map((log) => {
      const details = log.rejectionReason
        ? `${escapeHtml(log.description)}<br/><strong>Rejection reason:</strong> ${escapeHtml(log.rejectionReason)}`
        : escapeHtml(log.description);

      return `
        <tr>
          <td><strong>${escapeHtml(log.id)}</strong></td>
          <td>${escapeHtml(log.timestamp)}</td>
          <td>${escapeHtml(log.residentName)}</td>
          <td>${escapeHtml(log.barangay)}</td>
          <td>${escapeHtml(log.complaintType)}</td>
          <td>${escapeHtml(getStatusLabel(log.status))}</td>
          <td>${details}</td>
        </tr>
      `;
    })
    .join('');

  printWindow.document.write(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Report Logs — Complaint Management System</title>
    <style>
      body { font-family: Inter, system-ui, -apple-system, sans-serif; color: #0f172a; margin: 28px; font-size: 12px; }
      h1 { font-size: 18px; margin: 0 0 4px; }
      .meta { color: #475569; margin: 0 0 12px; line-height: 1.5; }
      .summary { font-weight: 600; margin-bottom: 14px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; vertical-align: top; }
      th { background: #0b1528; color: #ffffff; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
      tr:nth-child(even) td { background: #f8fafc; }
      @media print { body { margin: 12px; } }
    </style>
  </head>
  <body>
    <h1>Davao City District — Complaint Management System</h1>
    <p class="meta">
      Report Logs (${escapeHtml(rangeLabel)})<br/>
      Generated: ${escapeHtml(generatedAt)}
    </p>
    <p class="summary">Total: ${logs.length} &nbsp;|&nbsp; Completed: ${completedCount} &nbsp;|&nbsp; Rejected: ${rejectedCount}</p>
    <table>
      <thead>
        <tr>
          <th>Complaint ID</th>
          <th>Timestamp</th>
          <th>Resident</th>
          <th>District</th>
          <th>Complaint Type</th>
          <th>Status</th>
          <th>Details / Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml || '<tr><td colspan="7" style="text-align:center;color:#64748b;">No records for the selected date range.</td></tr>'}
      </tbody>
    </table>
  </body>
</html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}
