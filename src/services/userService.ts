import { User } from '../models/User';
import { AppError } from '../utils/errors';
import bcryptjs from 'bcryptjs';

export interface UpdateProfileDTO {
  name?: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export class UserService {
  /**
   * Get user profile
   */
  static async getProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    return user;
  }

  /**
   * Update user profile
   */
  static async updateProfile(userId: string, data: UpdateProfileDTO) {
    // Check if email is already in use
    if (data.email) {
      const existingUser = await User.findOne({
        email: data.email,
        _id: { $ne: userId },
      });
      if (existingUser) {
        throw new AppError(400, 'Email already in use');
      }
    }

    const user = await User.findByIdAndUpdate(userId, data, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user;
  }

  /**
   * Change user password
   */
  static async changePassword(userId: string, data: ChangePasswordDTO) {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = data;

    // Passwords must match
    if (newPassword !== confirmPassword) {
      throw new AppError(400, 'New passwords do not match');
    }

    // Get user with password
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new AppError(401, 'Current password is incorrect');
    }

    // Update password
    user.password = newPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  }

  /**
   * Update user FCM push token
   */
  static async updateFcmToken(userId: string, fcmToken: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { fcmToken },
      { new: true }
    );

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user;
  }
}

