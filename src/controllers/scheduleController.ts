import { Request, Response, NextFunction } from 'express';
import {
  ScheduleService,
  CreateScheduleDTO,
  UpdateScheduleDTO,
} from '../services/scheduleService';
import { asyncHandler } from '../utils/errors';
import { validationResult } from 'express-validator';

export class ScheduleController {
  /**
   * Create schedule
   * POST /api/schedules
   */
  static createSchedule = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { fieldId, ...scheduleData } = req.body;

      const schedule = await ScheduleService.createSchedule(
        fieldId,
        req.user!.id,
        scheduleData as CreateScheduleDTO,
      );

      res.status(201).json({
        success: true,
        message: 'Schedule created successfully',
        data: schedule,
      });
    },
  );

  /**
   * Get schedules by field
   * GET /api/schedules?fieldId=xxx
   */
  static getSchedulesByField = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const fieldId = req.query.fieldId as string;

      const schedules = await ScheduleService.getSchedulesByField(fieldId);

      res.status(200).json({
        success: true,
        message: 'Schedules retrieved successfully',
        data: schedules,
      });
    },
  );

  /**
   * Get schedule by ID
   * GET /api/schedules/:id
   */
  static getScheduleById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const schedule = await ScheduleService.getScheduleById(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Schedule retrieved successfully',
        data: schedule,
      });
    },
  );

  /**
   * Update schedule
   * PUT /api/schedules/:id
   */
  static updateSchedule = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const schedule = await ScheduleService.updateSchedule(
        req.params.id,
        req.user!.id,
        req.body as UpdateScheduleDTO,
      );

      res.status(200).json({
        success: true,
        message: 'Schedule updated successfully',
        data: schedule,
      });
    },
  );

  /**
   * Delete schedule
   * DELETE /api/schedules/:id
   */
  static deleteSchedule = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await ScheduleService.deleteSchedule(
        req.params.id,
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    },
  );
}
