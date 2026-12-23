import { Router } from 'express';
import authRoutes from './auth.routes.js';
import complaintsRoutes from './complaints.routes.js';
import healthRoutes from './health.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/complaints', complaintsRoutes);

export default router;
