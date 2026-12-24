import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  listNotificationsForUser,
  markAllNotificationsRead,
  markNotificationRead,
} from '../repositories/notification.repository.js';
import { findUserById } from '../repositories/user.repository.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    const notifications = await listNotificationsForUser(user);
    res.status(200).json({ notifications });
  } catch (error) {
    next(error);
  }
});

router.patch('/read-all', async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    const updated = await markAllNotificationsRead(user);
    res.status(200).json({ notifications: updated });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    const updated = await markNotificationRead(req.params.id, user);
    res.status(200).json({ notification: updated });
  } catch (error) {
    next(error);
  }
});

export default router;

