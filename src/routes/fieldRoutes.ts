import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { FieldController } from '../controllers/fieldController';
import { validateCreateField, validateUpdateField } from '../middlewares/validation';
import { UserRole } from '../models/User';

const router = Router();

/**
 * Field routes
 */

// Get fields by business (public)
router.get('/', FieldController.getFieldsByBusiness);

// Get field by ID (public)
router.get('/:id', FieldController.getFieldById);

// Create field (admin only)
router.post(
  '/',
  authenticate,
  authorize(UserRole.ADMIN),
  validateCreateField,
  FieldController.createField
);

// Update field (admin only)
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  validateUpdateField,
  FieldController.updateField
);

// Delete field (admin only)
router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  FieldController.deleteField
);

export default router;
