import { User, UserRole } from '../models/User';
import { generateToken } from '../utils/jwt';
import { AppError } from '../utils/errors';

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: UserRole;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export class AuthService {
  /**
   * Register new user
   */
  static async register(data: RegisterDTO) {
    const { name, email, password, confirmPassword, role = UserRole.CLIENT } =
      data;

    // Validate passwords match
    if (password !== confirmPassword) {
      throw new AppError(400, 'Passwords do not match');
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError(400, 'Email already registered');
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      role,
    });

    await user.save();

    // Generate token
    const token = generateToken({
      id: user._id.toString(),
      role: user.role,
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Login user
   */
  static async login(data: LoginDTO) {
    const { email, password } = data;

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    // Generate token
    const token = generateToken({
      id: user._id.toString(),
      role: user.role,
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    return user;
  }
}
