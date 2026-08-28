import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { UserController } from '../controllers/userController';
import {
  validateUpdateProfile,
  validateChangePassword,
} from '../middlewares/validation';

const router = Router();

/**
 * User routes - all protected with authentication
 */

// Get user profile
router.get('/profile', authenticate, UserController.getProfile);

// Update user profile
router.put('/profile', 
  authenticate, 
  validateUpdateProfile, 
  UserController.updateProfile
);

// Change password
router.post('/profile/change-password',
  authenticate,
  validateChangePassword,
  UserController.changePassword
);

// Update FCM token
router.post('/profile/fcm-token',
  authenticate,
  UserController.updateFcmToken
);

export default router;

