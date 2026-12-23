import { FileDown, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Complaint } from '../../types/complaint';
import {
  downloadReportLogsPdf,
  filterLogsByDateRange,
  printReportLogs,
} from '../../utils/exportReportLogs';
import { Button } from '../ui/Button';
import { Modal } from './Modal';

interface ExportReportLogsModalProps {
  isOpen: boolean;
  logs: Complaint[];
  onClose: () => void;
}

export function ExportReportLogsModal({
  isOpen,
  logs,
  onClose,
}: ExportReportLogsModalProps) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const matchingLogs = useMemo(
    () => filterLogsByDateRange(logs, fromDate, toDate),
    [logs, fromDate, toDate]
  );

  function handleDownloadPdf() {
    downloadReportLogsPdf(matchingLogs, fromDate, toDate);
    onClose();
  }

  function handlePrint() {
    printReportLogs(matchingLogs, fromDate, toDate);
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      title="Export Report Logs"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Select a date range to export or print. Leave blank to include all
          report logs.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="export-from-date"
              className="text-xs font-medium text-slate-700"
            >
              From Date
            </label>
            <input
              id="export-from-date"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="export-to-date"
              className="text-xs font-medium text-slate-700"
            >
              To Date
            </label>
            <input
              id="export-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setToDate(event.target.value)}
              className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
            />
          </div>
        </div>

        <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 tabular-nums">
          {matchingLogs.length}{' '}
          {matchingLogs.length === 1 ? 'record' : 'records'} selected for export
        </p>

        <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
          <Button
            variant="secondary"
            onClick={handlePrint}
            disabled={matchingLogs.length === 0}
            className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
          >
            <Printer aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Print</span>
          </Button>
          <Button
            type="button"
            onClick={handleDownloadPdf}
            disabled={matchingLogs.length === 0}
            className="min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium"
          >
            <FileDown aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
