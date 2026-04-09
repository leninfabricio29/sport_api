import jwt from 'jsonwebtoken';
import { config } from '../config/environment';

export interface JWTPayload {
  id: string;
  role: string;
}

/**
 * Generate JWT token
 * @param payload - Token payload
 * @returns JWT token
 */
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpire as jwt.SignOptions['expiresIn'],
  });
};

/**
 * Verify JWT token
 * @param token - JWT token
 * @returns Verified payload
 */
export const verifyToken = (token: string): JWTPayload => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid token');
  }
};
