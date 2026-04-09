import { Request, Response, NextFunction } from 'express';
import { AuthService, RegisterDTO, LoginDTO } from '../services/authService';
import { asyncHandler, AppError } from '../utils/errors';
import { validationResult } from 'express-validator';

export class AuthController {
  /**
   * Register user
   * POST /api/auth/register
   */
  static register = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const result = await AuthService.register(req.body as RegisterDTO);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    },
  );

  /**
   * Login user
   * POST /api/auth/login
   */
  static login = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const result = await AuthService.login(req.body as LoginDTO);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    },
  );
}
