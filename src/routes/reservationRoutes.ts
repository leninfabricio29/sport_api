import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { ReservationController } from '../controllers/reservationController';
import { validateCreateReservation } from '../middlewares/validation';
import { uploadSingleImage } from '../config/multer';
import { UserRole } from '../models/User';

const router = Router();

/**
 * Reservation routes
 */

// Get reservations (authenticated)
router.get(
  '/',
  authenticate,
  ReservationController.getReservations
);

// Get reservation by ID (authenticated)
router.get(
  '/:id',
  authenticate,
  ReservationController.getReservationById
);

// Create reservation (client only)
router.post(
  '/',
  authenticate,
  authorize(UserRole.CLIENT),
  uploadSingleImage,
  validateCreateReservation,
  ReservationController.createReservation
);

// Confirm reservation (admin only)
router.patch(
  '/:id/confirm',
  authenticate,
  authorize(UserRole.ADMIN),
  ReservationController.confirmReservation
);

// Reject reservation (admin only)
router.patch(
  '/:id/reject',
  authenticate,
  authorize(UserRole.ADMIN),
  ReservationController.rejectReservation
);

// Validate reservation by code (admin only)
router.post(
  '/validate-code',
  authenticate,
  authorize(UserRole.ADMIN),
  ReservationController.validateReservationByCode
);

// Cancel reservation (client only)
router.patch(
  '/:id/cancel',
  authenticate,
  authorize(UserRole.CLIENT),
  ReservationController.cancelReservation
);

export default router;
