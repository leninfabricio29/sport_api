import { firebaseMessaging } from '../config/firebase';
import Pusher from 'pusher';
import { config } from '../config/environment';
import {
  Notification,
  NotificationType,
} from '../models/Notification';

type NotificationData = Record<string, any>;

const pusherClient = new Pusher({
  appId: config.pusher.appId,
  key: config.pusher.key,
  secret: config.pusher.secret,
  cluster: config.pusher.cluster,
  useTLS: config.pusher.useTLS,
});

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface CreateNotificationInput {
  emitter: string;
  recipient: string;
  type: NotificationType;
  data: NotificationData;
}

export class NotificationService {
  static async createNotification(input: CreateNotificationInput) {
    const notification = await Notification.create({
      emitter: input.emitter,
      recipient: input.recipient,
      type: input.type,
      data: input.data,
      read: false,
    });

    const payload = {
      id: notification._id,
      emitter: notification.emitter,
      recipient: notification.recipient,
      type: notification.type,
      data: notification.data,
      createdAt: notification.createdAt,
      message: input.data?.message,
    };

    // Recipient-specific channel for proper per-user realtime notifications.
    try {
      await pusherClient.trigger(
        `notifications-${input.recipient}`,
        'notification:new',
        payload,
      );
    } catch (pusherErr) {
      console.warn('Pusher notification delivery warning:', pusherErr);
    }

    // Try FCM Push Notification if recipient has fcmToken
    try {
      const { User } = await import('../models/User');
      const recipientUser = await User.findById(input.recipient).select('fcmToken');
      if (recipientUser?.fcmToken) {
        await sendNotification(recipientUser.fcmToken, {
          title: 'Actualizacion de Reserva',
          body: input.data?.message || 'Tienes una nueva notificacion',
          data: {
            reservationId: String(input.data?.reservationId || ''),
            type: String(input.type),
          },
        });
      }
    } catch (fcmErr) {
      console.warn('FCM notification delivery warning:', fcmErr);
    }

    return notification;
  }

  static async getNotificationsForUser(
    userId: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const skip = (page - 1) * limit;
    const query = { recipient: userId };

    const notifications = await Notification.find(query)
      .populate('emitter', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      read: false,
    });

    return {
      notifications,
      unreadCount,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async markAsRead(notificationId: string, userId: string) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: true },
      { new: true }
    );
    return notification;
  }

  static async markAllAsRead(userId: string) {
    await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true }
    );
    return { success: true };
  }

  static async getUnreadCount(userId: string) {
    const count = await Notification.countDocuments({
      recipient: userId,
      read: false,
    });
    return { unreadCount: count };
  }

  static async notifyReservationCreated(params: {
    reservationId: string;
    businessId: string;
    recipientAdminId: string;
    clientName: string;
    fieldName: string;
    reservationDate: string;
    startTime: string;
    endTime: string;
  }) {
    return this.createNotification({
      emitter: params.businessId,
      recipient: params.recipientAdminId,
      type: NotificationType.RESERVATION_CREATED,
      data: {
        reservationId: params.reservationId,
        message: `Nueva reserva de ${params.clientName} para ${params.fieldName}`,
        reservationDate: params.reservationDate,
        startTime: params.startTime,
        endTime: params.endTime,
      },
    });
  }

  static async notifyReservationConfirmed(params: {
    reservationId: string;
    businessId: string;
    recipientClientId: string;
    fieldName: string;
    reservationDate: string;
    startTime: string;
    endTime: string;
  }) {
    return this.createNotification({
      emitter: params.businessId,
      recipient: params.recipientClientId,
      type: NotificationType.RESERVATION_CONFIRMED,
      data: {
        reservationId: params.reservationId,
        message: `Tu reserva para ${params.fieldName} fue confirmada`,
        reservationDate: params.reservationDate,
        startTime: params.startTime,
        endTime: params.endTime,
      },
    });
  }

  static async notifyReservationRejected(params: {
    reservationId: string;
    businessId: string;
    recipientClientId: string;
    fieldName: string;
    reservationDate: string;
    startTime: string;
    endTime: string;
  }) {
    return this.createNotification({
      emitter: params.businessId,
      recipient: params.recipientClientId,
      type: NotificationType.RESERVATION_REJECTED,
      data: {
        reservationId: params.reservationId,
        message: `Tu reserva para ${params.fieldName} fue rechazada`,
        reservationDate: params.reservationDate,
        startTime: params.startTime,
        endTime: params.endTime,
      },
    });
  }
}

/**
 * Send notification to user device
 * Requires FCM token stored in database
 */
export const sendNotification = async (
  fcmToken: string,
  payload: NotificationPayload,
): Promise<void> => {
  try {
    if (!firebaseMessaging) {
      throw new Error('Firebase Messaging no está inicializado');
    }

    await firebaseMessaging.send({
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data,
      token: fcmToken,
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

/**
 * Send multicast notification to multiple devices
 */
export const sendMulticastNotification = async (
  tokens: string[],
  payload: NotificationPayload,
): Promise<void> => {
  try {
    if (!firebaseMessaging) {
      throw new Error('Firebase Messaging no está inicializado');
    }

    await firebaseMessaging.sendMulticast({
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data,
      tokens,
    });
  } catch (error) {
    console.error('Error sending multicast notification:', error);
    throw error;
  }
};
