import { Request, Response, NextFunction } from 'express';
import { FieldService, CreateFieldDTO, UpdateFieldDTO } from '../services/fieldService';
import { asyncHandler } from '../utils/errors';
import { validationResult } from 'express-validator';

export class FieldController {
  /**
   * Create field
   * POST /api/fields
   */
  static createField = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

    console.log('Creating field with data:', req.body)


      const { businessId, ...fieldData } = req.body;

      const field = await FieldService.createField(
        businessId,
        req.user!.id,
        fieldData as CreateFieldDTO,
      );

      res.status(201).json({
        success: true,
        message: 'Field created successfully',
        data: field,
      });
    },
  );

  /**
   * Get fields by business
   * GET /api/fields?businessId=xxx
   */
  static getFieldsByBusiness = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const businessId = req.query.businessId as string;

      const fields = await FieldService.getFieldsByBusiness(businessId);

      res.status(200).json({
        success: true,
        message: 'Fields retrieved successfully',
        data: fields,
      });
    },
  );

  /**
   * Get field by ID
   * GET /api/fields/:id
   */
  static getFieldById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const field = await FieldService.getFieldById(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Field retrieved successfully',
        data: field,
      });
    },
  );

  /**
   * Update field
   * PUT /api/fields/:id
   */
  static updateField = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const field = await FieldService.updateField(
        req.params.id,
        req.user!.id,
        req.body as UpdateFieldDTO,
      );

      res.status(200).json({
        success: true,
        message: 'Field updated successfully',
        data: field,
      });
    },
  );

  /**
   * Delete field
   * DELETE /api/fields/:id
   */
  static deleteField = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await FieldService.deleteField(req.params.id, req.user!.id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    },
  );
}
