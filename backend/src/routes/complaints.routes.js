import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createComplaint,
  listComplaintsAndLogs,
  rejectComplaint,
  updateComplaintStatus,
} from '../repositories/complaint.repository.js';
import { AppError } from '../utils/AppError.js';

const router = Router();

const createComplaintSchema = z.object({
  residentName: z.string().trim().min(1),
  barangay: z.string().trim().min(1),
  complaintType: z.string().trim().min(1),
  description: z.string().trim().min(1).max(2000),
  images: z.array(z.string()).max(3).optional().default([]),
});

const updateStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'UNDER_REVIEW',
    'IN_PROGRESS',
    'RESOLVED',
    'ENDORSED',
  ]),
});

const rejectSchema = z.object({
  reason: z.string().trim().min(1, 'Rejection reason is required').max(1000),
});

router.use(requireAuth);

router.get('/', (_req, res) => {
  res.status(200).json(listComplaintsAndLogs());
});

router.post('/', validate(createComplaintSchema), (req, res) => {
  const complaint = createComplaint(req.body);
  res.status(201).json({ complaint });
});

router.patch('/:id/status', validate(updateStatusSchema), (req, res, next) => {
  const updated = updateComplaintStatus(req.params.id, req.body.status);
  if (!updated) {
    return next(new AppError(404, 'NOT_FOUND', 'Complaint not found'));
  }
  return res.status(200).json({ complaint: updated });
});

router.post('/:id/reject', validate(rejectSchema), (req, res, next) => {
  const rejected = rejectComplaint(req.params.id, req.body.reason);
  if (!rejected) {
    return next(new AppError(404, 'NOT_FOUND', 'Complaint not found'));
  }
  return res.status(200).json({ complaint: rejected });
});

export default router;
