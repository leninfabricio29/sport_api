import { Schedule, ITimeSlot } from '../models/Schedule';
import { Field } from '../models/Field';
import { Business } from '../models/Business';
import { AppError } from '../utils/errors';

export interface CreateScheduleDTO {
  dayOfWeek: number;
  timeSlots: ITimeSlot[];
}

export interface UpdateScheduleDTO {
  timeSlots?: ITimeSlot[];
}

export class ScheduleService {
  /**
   * Create schedule for field
   */
  static async createSchedule(
    fieldId: string,
    ownerId: string,
    data: CreateScheduleDTO,
  ) {
    const field = await Field.findById(fieldId).populate('business');

    if (!field) {
      throw new AppError(404, 'Field not found');
    }

    // Verify ownership
    const business = field.business as any;
    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to create schedule for this field');
    }

    // Check if schedule already exists for this day
    const existingSchedule = await Schedule.findOne({
      field: fieldId,
      dayOfWeek: data.dayOfWeek,
    });

    if (existingSchedule) {
      throw new AppError(
        400,
        `Schedule already exists for day ${data.dayOfWeek}`,
      );
    }

    const schedule = new Schedule({
      field: fieldId,
      ...data,
    });

    await schedule.save();
    return schedule;
  }

  /**
   * Get schedules for field
   */
  static async getSchedulesByField(fieldId: string) {
    const schedules = await Schedule.find({ field: fieldId })
      .populate('field', 'name type')
      .sort('dayOfWeek');

    return schedules;
  }

  /**
   * Get schedule by ID
   */
  static async getScheduleById(scheduleId: string) {
    const schedule = await Schedule.findById(scheduleId).populate(
      'field',
      'name type',
    );

    if (!schedule) {
      throw new AppError(404, 'Schedule not found');
    }

    return schedule;
  }

  /**
   * Update schedule
   */
  static async updateSchedule(
    scheduleId: string,
    ownerId: string,
    data: UpdateScheduleDTO,
  ) {
    const schedule = await Schedule.findById(scheduleId).populate('field');

    if (!schedule) {
      throw new AppError(404, 'Schedule not found');
    }

    const field = schedule.field as any;
    const businessId = (field.business as any).toString();

    const business = await Business.findById(businessId);
    if (business?.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to update this schedule');
    }

    Object.assign(schedule, data);
    await schedule.save();
    return schedule;
  }

  /**
   * Delete schedule
   */
  static async deleteSchedule(scheduleId: string, ownerId: string) {
    const schedule = await Schedule.findById(scheduleId).populate('field');

    if (!schedule) {
      throw new AppError(404, 'Schedule not found');
    }

    const field = schedule.field as any;
    const businessId = (field.business as any).toString();

    const business = await Business.findById(businessId);
    if (business?.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to delete this schedule');
    }

    await Schedule.findByIdAndDelete(scheduleId);
    return { message: 'Schedule deleted successfully' };
  }
}
