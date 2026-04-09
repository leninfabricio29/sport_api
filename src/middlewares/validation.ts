import { body } from 'express-validator';

/**
 * Auth validation rules
 */
export const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required'),
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * Profile validation rules
 */
export const validateUpdateProfile = [
  body('name').optional().trim(),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('phone').optional().trim(),
];

export const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required'),
];

/**
 * Business validation rules
 */
export const validateCreateBusiness = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Business name is required'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Business description is required'),
  body('location.latitude')
    .isNumeric()
    .withMessage('Latitude must be numeric'),
  body('location.longitude')
    .isNumeric()
    .withMessage('Longitude must be numeric'),
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Address is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];

export const validateUpdateBusiness = [
  body('name').optional().trim(),
  body('description').optional().trim(),
  body('location.latitude').optional().isNumeric(),
  body('location.longitude').optional().isNumeric(),
  body('location.address').optional().trim(),
  body('phone').optional().trim(),
  body('email').optional().isEmail().normalizeEmail(),
];

/**
 * Field validation rules
 */
export const validateCreateField = [
  body('name').trim().notEmpty().withMessage('Field name is required'),
  body('description').optional().trim(),
  body('type')
    .notEmpty()
    .isIn(['soccer', 'futsal', 'tennis', 'basketball', 'volleyball'])
    .withMessage('Invalid field type'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('pricePerHour')
    .isFloat({ min: 0 })
    .withMessage('Price must be positive'),
];

export const validateUpdateField = [
  body('name').optional().trim(),
  body('description').optional().trim(),
  body('type')
    .optional()
    .isIn(['soccer', 'futsal', 'tennis', 'basketball', 'volleyball']),
  body('capacity').optional().isInt({ min: 1 }),
  body('pricePerHour').optional().isFloat({ min: 0 }),
];

/**
 * Schedule validation rules
 */
export const validateCreateSchedule = [
  body('dayOfWeek')
    .isInt({ min: 0, max: 6 })
    .withMessage('Day of week must be 0-6'),
  body('timeSlots')
    .isArray()
    .withMessage('Time slots must be an array'),
  body('timeSlots.*.startTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid start time format (HH:mm)'),
  body('timeSlots.*.endTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid end time format (HH:mm)'),
];

export const validateUpdateSchedule = [
  body('timeSlots').optional().isArray(),
  body('timeSlots.*.startTime')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('timeSlots.*.endTime')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
];

/**
 * Reservation validation rules
 */
export const validateCreateReservation = [
  body('businessId').notEmpty().withMessage('Business ID is required'),
  body('fieldId').notEmpty().withMessage('Field ID is required'),
  body('reservationDate')
    .isISO8601()
    .withMessage('Invalid reservation date format'),
  body('startTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid start time format (HH:mm)'),
  body('endTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid end time format (HH:mm)'),
  body('notes').optional().trim(),
];
