import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notificationService';
import { asyncHandler } from '../utils/errors';

export class NotificationController {
  /**
   * Get user notifications
   * GET /api/notifications
   */
  static getNotifications = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await NotificationService.getNotificationsForUser(
        req.user!.id,
        page,
        limit,
      );

      res.status(200).json({
        success: true,
        message: 'Notifications retrieved successfully',
        data: result,
      });
    },
  );

  /**
   * Mark notification as read
   * PATCH /api/notifications/:id/read
   */
  static markAsRead = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const notification = await NotificationService.markAsRead(
        req.params.id,
        req.user!.id,
      );

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found',
        });
      }

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: notification,
      });
    },
  );

  /**
   * Mark all notifications as read
   * PATCH /api/notifications/read-all
   */
  static markAllAsRead = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      await NotificationService.markAllAsRead(req.user!.id);

      res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    },
  );

  /**
   * Get unread notifications count
   * GET /api/notifications/unread-count
   */
  static getUnreadCount = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await NotificationService.getUnreadCount(req.user!.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    },
  );
}
