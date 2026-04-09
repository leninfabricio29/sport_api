import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validateRegister, validateLogin } from '../middlewares/validation';

const router = Router();

/**
 * Auth routes
 */

// Register
router.post('/register', validateRegister, AuthController.register);

// Login
router.post('/login', validateLogin, AuthController.login);

export default router;
