import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { AdminController } from '../controllers/adminController';
import { UserRole } from '../models/User';

const router = Router();

// Protected admin routes
router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

router.get('/metrics', AdminController.getMetrics);

export default router;
