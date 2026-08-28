import { Reservation, ReservationStatus } from '../models/Reservation';
import { Field } from '../models/Field';
import { Business } from '../models/Business';
import { AppError } from '../utils/errors';
import { generateUniqueReservationCode } from '../utils/reservationCode';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { NotificationService } from './notificationService';

export interface CreateReservationDTO {
  businessId: string;
  fieldId: string;
  reservationDate: Date;
  startTime: string;
  endTime: string;
  notes?: string;
}

export class ReservationService {
  /**
   * Create new reservation
   */
  static async createReservation(
    clientId: string,
    data: CreateReservationDTO,
    paymentImageBuffer?: Buffer,
  ) {
    const { businessId, fieldId, reservationDate, startTime, endTime, notes } =
      data;

    // Verify field exists
    const field = await Field.findById(fieldId);
    if (!field) {
      throw new AppError(404, 'Field not found');
    }

    if (field.business.toString() !== businessId) {
      throw new AppError(400, 'Field does not belong to specified business');
    }

    // Check for overlapping reservations on the same field and day (PENDING or CONFIRMED)
    const targetDate = new Date(reservationDate);
    const startOfDay = new Date(targetDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const conflictingReservation = await Reservation.findOne({
      field: fieldId,
      reservationDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: [ReservationStatus.PENDING, ReservationStatus.CONFIRMED] },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (conflictingReservation) {
      throw new AppError(
        409,
        'El horario seleccionado ya se encuentra reservado o pendiente de aprobacion',
      );
    }

    // Check if payment image is provided
    if (!paymentImageBuffer) {
      throw new AppError(400, 'Payment proof image is required');
    }

    // Upload payment proof image
    const paymentProof = await uploadImageToCloudinary(
      paymentImageBuffer,
      'sport_api/reservations/payments',
    );

    // Generate unique reservation code
    const reservationCode = await generateUniqueReservationCode();

    const reservation = new Reservation({
      client: clientId,
      business: businessId,
      field: fieldId,
      reservationDate,
      startTime,
      endTime,
      status: ReservationStatus.PENDING,
      reservationCode,
      paymentProof,
      notes,
    });

    console.log('Creating reservation with data:', {
      clientId,
      businessId,
      fieldId,
      reservationDate,
      startTime,
      endTime,
      notes,
      hasPaymentProof: !!paymentImageBuffer,
    });
    

    await reservation.save();
    const populatedReservation = await reservation.populate([
      { path: 'client', select: 'name email' },
      { path: 'field', select: 'name' },
      { path: 'business', select: 'owner' },
    ]);

    const businessOwnerId = (populatedReservation.business as any)?.owner?.toString();
    const clientName = (populatedReservation.client as any)?.name || 'Cliente';
    const fieldName = (populatedReservation.field as any)?.name || 'Cancha';

    if (businessOwnerId) {
      await NotificationService.notifyReservationCreated({
        reservationId: populatedReservation._id.toString(),
        businessId: businessId,
        recipientAdminId: businessOwnerId,
        clientName,
        fieldName,
        reservationDate: new Date(reservationDate).toISOString(),
        startTime,
        endTime,
      });
    }

    return populatedReservation;
  }

  /**
   * Get all reservations (admin/client)
   */
  static async getAllReservations(
    userId: string,
    userRole: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    let query: any = {};

    // If client, only show their reservations
    if (userRole === 'CLIENT') {
      query.client = userId;
    }
    // If admin, show reservations for their businesses
    else if (userRole === 'ADMIN') {
      // Get admin's businesses
      const businesses = await Field.find().populate('business');
      const businessIds = businesses
        .filter((f) => (f.business as any).owner.toString() === userId)
        .map((f) => f.business);

      query.business = { $in: businessIds };
    }

    const reservations = await Reservation.find(query)
      .populate('client', 'name email')
      .populate('business', 'name')
      .populate('field', 'name type')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Reservation.countDocuments(query);

    return {
      reservations,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get reservation by ID
   */
  static async getReservationById(reservationId: string) {
    const reservation = await Reservation.findById(reservationId)
      .populate('client', 'name email phone')
      .populate('business', 'name location')
      .populate('field', 'name type pricePerHour');

    if (!reservation) {
      throw new AppError(404, 'Reservation not found');
    }

    return reservation;
  }

  /**
   * Approve/confirm reservation (admin only)
   */
  static async confirmReservation(
    reservationId: string,
    adminId: string,
  ) {
    const reservation = await Reservation.findById(reservationId).populate('field');

    if (!reservation) {
      throw new AppError(404, 'Reservation not found');
    }

    const business = await Business.findById(reservation.business).select('owner');
    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    // Verify admin owns the business
    if (business.owner.toString() !== adminId) {
      throw new AppError(403, 'Not authorized to confirm this reservation');
    }

    if (reservation.status !== ReservationStatus.PENDING) {
      throw new AppError(
        400,
        `Cannot confirm reservation with status: ${reservation.status}`,
      );
    }

    reservation.status = ReservationStatus.CONFIRMED;
    await reservation.save();

    const fieldName = (reservation.field as any)?.name || 'Cancha';
    await NotificationService.notifyReservationConfirmed({
      reservationId: reservation._id.toString(),
      businessId: reservation.business.toString(),
      recipientClientId: reservation.client.toString(),
      fieldName,
      reservationDate: reservation.reservationDate.toISOString(),
      startTime: reservation.startTime,
      endTime: reservation.endTime,
    });

    return reservation;
  }

  /**
   * Reject reservation (admin only)
   */
  static async rejectReservation(
    reservationId: string,
    adminId: string,
  ) {
    const reservation = await Reservation.findById(reservationId).populate('field');

    if (!reservation) {
      throw new AppError(404, 'Reservation not found');
    }

    const business = await Business.findById(reservation.business).select('owner');
    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    // Verify admin owns the business
    if (business.owner.toString() !== adminId) {
      throw new AppError(403, 'Not authorized to reject this reservation');
    }

    if (reservation.status !== ReservationStatus.PENDING) {
      throw new AppError(
        400,
        `Cannot reject reservation with status: ${reservation.status}`,
      );
    }

    reservation.status = ReservationStatus.REJECTED;
    await reservation.save();

    const fieldName = (reservation.field as any)?.name || 'Cancha';
    await NotificationService.notifyReservationRejected({
      reservationId: reservation._id.toString(),
      businessId: reservation.business.toString(),
      recipientClientId: reservation.client.toString(),
      fieldName,
      reservationDate: reservation.reservationDate.toISOString(),
      startTime: reservation.startTime,
      endTime: reservation.endTime,
    });

    return reservation;
  }

  /**
   * Validate reservation by code (admin only)
   */
  static async validateReservationByCode(
    code: number,
    adminId: string,
  ) {
    const reservation = await Reservation.findOne({
      reservationCode: code,
    })
      .populate('client', 'name email')
      .populate('business', 'name')
      .populate('field', 'name');

    if (!reservation) {
      throw new AppError(404, 'Reservation not found');
    }

    // Mark as completed
    if (reservation.status === ReservationStatus.CONFIRMED) {
      reservation.status = ReservationStatus.COMPLETED;
      await reservation.save();
    }

    return reservation;
  }

  /**
   * Cancel reservation (client only)
   */
  static async cancelReservation(reservationId: string, clientId: string) {
    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      throw new AppError(404, 'Reservation not found');
    }

    if (reservation.client.toString() !== clientId) {
      throw new AppError(403, 'Not authorized to cancel this reservation');
    }

    if (
      reservation.status !== ReservationStatus.PENDING &&
      reservation.status !== ReservationStatus.CONFIRMED
    ) {
      throw new AppError(
        400,
        `Cannot cancel reservation with status: ${reservation.status}`,
      );
    }

    reservation.status = ReservationStatus.CANCELLED;
    await reservation.save();

    return reservation;
  }
}
