import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { BusinessController } from '../controllers/businessController';
import {
  validateCreateBusiness,
  validateUpdateBusiness,
} from '../middlewares/validation';
import { uploadMultipleImages } from '../config/multer';
import { UserRole } from '../models/User';

const router = Router();

/**
 * Business routes
 */

// Get all businesses (public)
router.get('/', BusinessController.getAllBusinesses);

// Get business by ID (public)
router.get('/:id', BusinessController.getBusinessById);

// Create business (admin only)
router.post(
  '/',
  authenticate,
  authorize(UserRole.ADMIN),
  uploadMultipleImages,
  validateCreateBusiness,
  BusinessController.createBusiness
);

// Get admin's businesses
router.get('/admin/my-businesses', 
  authenticate, 
  authorize(UserRole.ADMIN),
  BusinessController.getMyBusinesses
);

// Update business (admin only)
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  uploadMultipleImages,
  validateUpdateBusiness,
  BusinessController.updateBusiness
);

// Delete business image (admin only)
router.delete(
  '/:id/images/:publicId',
  authenticate,
  authorize(UserRole.ADMIN),
  BusinessController.deleteBusinessImage
);

// Delete business (admin only)
router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  BusinessController.deleteBusiness
);

export default router;
