import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);
router.patch('/me', requireAuth, authController.updateMe);
router.patch('/me/email', requireAuth, authController.updateEmail);
router.patch('/me/password', requireAuth, authController.updatePassword);
router.post('/register', requireAuth, authController.register);
router.get('/accounts', requireAuth, authController.listAccounts);
router.get('/residents', requireAuth, authController.listResidents);

export default router;
