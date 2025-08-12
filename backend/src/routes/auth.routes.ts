import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authenticate } from '../middleware/auth.middleware';
import {
  loginSchema,
  signupSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

// Public routes
router.post('/signup', validateBody(signupSchema.shape.body), authController.signup);
router.post('/login', validateBody(loginSchema.shape.body), authController.login);
router.post('/refresh', validateBody(refreshTokenSchema.shape.body), authController.refreshToken);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, validateBody(changePasswordSchema.shape.body), authController.changePassword);
router.get('/profile', authenticate, authController.getProfile);

export default router;