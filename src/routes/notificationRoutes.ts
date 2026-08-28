import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { NotificationController } from '../controllers/notificationController';

const router = Router();

// All notification routes are protected
router.use(authenticate);

router.get('/', NotificationController.getNotifications);
router.get('/unread-count', NotificationController.getUnreadCount);
router.patch('/read-all', NotificationController.markAllAsRead);
router.patch('/:id/read', NotificationController.markAsRead);

export default router;
