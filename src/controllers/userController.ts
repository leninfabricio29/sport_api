import { Request, Response, NextFunction } from 'express';
import {
  UserService,
  UpdateProfileDTO,
  ChangePasswordDTO,
} from '../services/userService';
import { asyncHandler } from '../utils/errors';
import { validationResult } from 'express-validator';

export class UserController {
  /**
   * Get user profile
   * GET /api/profile
   */
  static getProfile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const user = await UserService.getProfile(req.user!.id);

      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: user,
      });
    },
  );

  /**
   * Update user profile
   * PUT /api/profile
   */
  static updateProfile = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const user = await UserService.updateProfile(
        req.user!.id,
        req.body as UpdateProfileDTO,
      );

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user,
      });
    },
  );

  /**
   * Change user password
   * POST /api/profile/change-password
   */
  static changePassword = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      await UserService.changePassword(
        req.user!.id,
        req.body as ChangePasswordDTO,
      );

      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    },
  );

  /**
   * Update FCM token
   * POST /api/profile/fcm-token
   */
  static updateFcmToken = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { fcmToken } = req.body;
      if (!fcmToken) {
        return res.status(400).json({
          success: false,
          message: 'fcmToken is required',
        });
      }

      await UserService.updateFcmToken(req.user!.id, fcmToken);

      res.status(200).json({
        success: true,
        message: 'FCM token updated successfully',
      });
    },
  );
}
