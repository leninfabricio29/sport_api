import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { ScheduleController } from '../controllers/scheduleController';
import {
  validateCreateSchedule,
  validateUpdateSchedule,
} from '../middlewares/validation';
import { UserRole } from '../models/User';

const router = Router();

/**
 * Schedule routes
 */

// Get schedules by field (public)
router.get('/', ScheduleController.getSchedulesByField);

// Get schedule by ID (public)
router.get('/:id', ScheduleController.getScheduleById);

// Create schedule (admin only)
router.post(
  '/',
  authenticate,
  authorize(UserRole.ADMIN),
  validateCreateSchedule,
  ScheduleController.createSchedule
);

// Update schedule (admin only)
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  validateUpdateSchedule,
  ScheduleController.updateSchedule
);

// Delete schedule (admin only)
router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  ScheduleController.deleteSchedule
);

export default router;
