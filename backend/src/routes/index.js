import { Router } from 'express';
import authRoutes from './auth.routes.js';
import complaintsRoutes from './complaints.routes.js';
import healthRoutes from './health.routes.js';
import notificationsRoutes from './notifications.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/complaints', complaintsRoutes);
router.use('/notifications', notificationsRoutes);

export default router;
