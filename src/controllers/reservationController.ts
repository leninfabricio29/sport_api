import { Request, Response, NextFunction } from 'express';
import {
  ReservationService,
  CreateReservationDTO,
} from '../services/reservationService';
import { asyncHandler, AppError } from '../utils/errors';
import { validationResult } from 'express-validator';

export class ReservationController {
  /**
   * Create reservation
   * POST /api/reservations
   */
  static createReservation = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const paymentImage = req.file?.buffer;

      const reservation = await ReservationService.createReservation(
        req.user!.id,
        req.body as CreateReservationDTO,
        paymentImage,
      );

      res.status(201).json({
        success: true,
        message: 'Reservation created successfully',
        data: reservation,
      });
    },
  );

  /**
   * Get reservations
   * GET /api/reservations
   */
  static getReservations = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await ReservationService.getAllReservations(
        req.user!.id,
        req.user!.role,
        page,
        limit,
      );

      res.status(200).json({
        success: true,
        message: 'Reservations retrieved successfully',
        data: result,
      });
    },
  );

  /**
   * Get reservation by ID
   * GET /api/reservations/:id
   */
  static getReservationById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const reservation = await ReservationService.getReservationById(
        req.params.id,
      );

      res.status(200).json({
        success: true,
        message: 'Reservation retrieved successfully',
        data: reservation,
      });
    },
  );

  /**
   * Confirm reservation (admin only)
   * PATCH /api/reservations/:id/confirm
   */
  static confirmReservation = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const reservation = await ReservationService.confirmReservation(
        req.params.id,
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: 'Reservation confirmed successfully',
        data: reservation,
      });
    },
  );

  /**
   * Reject reservation (admin only)
   * PATCH /api/reservations/:id/reject
   */
  static rejectReservation = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const reservation = await ReservationService.rejectReservation(
        req.params.id,
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: 'Reservation rejected successfully',
        data: reservation,
      });
    },
  );

  /**
   * Validate reservation by code (admin only)
   * POST /api/reservations/validate-code
   */
  static validateReservationByCode = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { code } = req.body;

      if (!code || typeof code !== 'number') {
        throw new AppError(400, 'Valid reservation code is required');
      }

      const reservation = await ReservationService.validateReservationByCode(
        code,
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: 'Reservation validated successfully',
        data: reservation,
      });
    },
  );

  /**
   * Cancel reservation (client only)
   * PATCH /api/reservations/:id/cancel
   */
  static cancelReservation = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const reservation = await ReservationService.cancelReservation(
        req.params.id,
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: 'Reservation cancelled successfully',
        data: reservation,
      });
    },
  );
}
