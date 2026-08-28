import { Request, Response, NextFunction } from 'express';
import { Business } from '../models/Business';
import { Field } from '../models/Field';
import { Reservation, ReservationStatus } from '../models/Reservation';
import { asyncHandler } from '../utils/errors';

export class AdminController {
  /**
   * Get overall business & reservation metrics for admin dashboard
   * GET /api/admin/metrics
   */
  static getMetrics = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const adminId = req.user!.id;

      // Find all businesses owned by this admin
      const businesses = await Business.find({ owner: adminId }).select('_id name');
      const businessIds = businesses.map((b) => b._id);

      // Find all fields in these businesses
      const fields = await Field.find({ business: { $in: businessIds } });
      const fieldIds = fields.map((f) => f._id);

      // Today range
      const todayStart = new Date();
      todayStart.setUTCHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setUTCHours(23, 59, 59, 999);

      // Aggregate reservation stats
      const reservations = await Reservation.find({
        business: { $in: businessIds },
      })
        .populate('field', 'name pricePerHour')
        .populate('client', 'name email phone')
        .sort({ createdAt: -1 });

      const totalReservations = reservations.length;
      let pendingCount = 0;
      let confirmedCount = 0;
      let completedCount = 0;
      let cancelledCount = 0;
      let rejectedCount = 0;
      let todayCount = 0;
      let totalRevenue = 0;

      for (const res of reservations) {
        if (res.status === ReservationStatus.PENDING) pendingCount++;
        else if (res.status === ReservationStatus.CONFIRMED) confirmedCount++;
        else if (res.status === ReservationStatus.COMPLETED) completedCount++;
        else if (res.status === ReservationStatus.CANCELLED) cancelledCount++;
        else if (res.status === ReservationStatus.REJECTED) rejectedCount++;

        const resDate = new Date(res.reservationDate);
        if (resDate >= todayStart && resDate <= todayEnd) {
          todayCount++;
        }

        // Calculate revenue for confirmed/completed
        if (
          res.status === ReservationStatus.CONFIRMED ||
          res.status === ReservationStatus.COMPLETED
        ) {
          const fieldPrice = (res.field as any)?.pricePerHour || 0;
          totalRevenue += fieldPrice;
        }
      }

      res.status(200).json({
        success: true,
        data: {
          businessesCount: businesses.length,
          fieldsCount: fields.length,
          totalReservations,
          todayReservationsCount: todayCount,
          totalRevenue,
          statusBreakdown: {
            pending: pendingCount,
            confirmed: confirmedCount,
            completed: completedCount,
            cancelled: cancelledCount,
            rejected: rejectedCount,
          },
          recentReservations: reservations.slice(0, 6),
        },
      });
    },
  );
}
