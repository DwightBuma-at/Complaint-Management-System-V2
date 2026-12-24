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

router.get('/', async (_req, res, next) => {
  try {
    const data = await listComplaintsAndLogs();
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

router.post('/', validate(createComplaintSchema), async (req, res, next) => {
  try {
    const complaint = await createComplaint(req.body);
    res.status(201).json({ complaint });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:id/status',
  validate(updateStatusSchema),
  async (req, res, next) => {
    try {
      const updated = await updateComplaintStatus(
        req.params.id,
        req.body.status
      );
      if (!updated) {
        return next(new AppError(404, 'NOT_FOUND', 'Complaint not found'));
      }
      return res.status(200).json({ complaint: updated });
    } catch (error) {
      return next(error);
    }
  }
);

router.post('/:id/reject', validate(rejectSchema), async (req, res, next) => {
  try {
    const rejected = await rejectComplaint(req.params.id, req.body.reason);
    if (!rejected) {
      return next(new AppError(404, 'NOT_FOUND', 'Complaint not found'));
    }
    return res.status(200).json({ complaint: rejected });
  } catch (error) {
    return next(error);
  }
});

export default router;
