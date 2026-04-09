import { Reservation } from '../models/Reservation';

/**
 * Generate unique numeric reservation code
 * Ensures the code is unique in the database
 * @returns Promise with unique numeric code
 */
export const generateUniqueReservationCode = async (): Promise<number> => {
  let code: number;
  let isUnique = false;

  while (!isUnique) {
    // Generate random 6-digit code (100000-999999)
    code = Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000;

    // Check if code already exists
    const existingReservation = await Reservation.findOne({
      reservationCode: code,
    });

    if (!existingReservation) {
      isUnique = true;
    }
  }

  return code!;
};

/**
 * Validate reservation code and return reservation
 * @param code - Numeric reservation code
 * @returns Promise with reservation document or null
 */
export const validateReservationCode = async (code: number) => {
  const reservation = await Reservation.findOne({
    reservationCode: code,
  })
    .populate('client', 'name email')
    .populate('business', 'name')
    .populate('field', 'name type');

  return reservation;
};
