import { Request, Response, NextFunction } from 'express';
import {
  BusinessService,
  CreateBusinessDTO,
  UpdateBusinessDTO,
} from '../services/businessService';
import { asyncHandler } from '../utils/errors';
import { validationResult } from 'express-validator';

export class BusinessController {
  /**
   * Create business
   * POST /api/businesses
   */
  static createBusiness = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const imageBuffers = (req.files as Express.Multer.File[])?.map(
        (f) => f.buffer,
      );

      const business = await BusinessService.createBusiness(
        req.user!.id,
        req.body as CreateBusinessDTO,
        imageBuffers,
      );

      res.status(201).json({
        success: true,
        message: 'Business created successfully',
        data: business,
      });
    },
  );

  /**
   * Get all businesses
   * GET /api/businesses
   */
  static getAllBusinesses = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await BusinessService.getAllBusinesses(page, limit);

      res.status(200).json({
        success: true,
        message: 'Businesses retrieved successfully',
        data: result,
      });
    },
  );

  /**
   * Get business by ID
   * GET /api/businesses/:id
   */
  static getBusinessById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const business = await BusinessService.getBusinessById(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Business retrieved successfully',
        data: business,
      });
    },
  );

  /**
   * Get businesses by owner
   * GET /api/admin/businesses
   */
  static getMyBusinesses = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const businesses = await BusinessService.getBusinessesByOwner(
        req.user!.id,
      );

      res.status(200).json({
        success: true,
        message: 'Businesses retrieved successfully',
        data: businesses,
      });
    },
  );

  /**
   * Update business
   * PUT /api/businesses/:id
   */
  static updateBusiness = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const imageBuffers = (req.files as Express.Multer.File[])?.map(
        (f) => f.buffer,
      );

      const business = await BusinessService.updateBusiness(
        req.params.id,
        req.user!.id,
        req.body as UpdateBusinessDTO,
        imageBuffers,
      );

      res.status(200).json({
        success: true,
        message: 'Business updated successfully',
        data: business,
      });
    },
  );

  /**
   * Delete business image
   * DELETE /api/businesses/:id/images/:publicId
   */
  static deleteBusinessImage = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const business = await BusinessService.deleteBusinessImage(
        req.params.id,
        req.user!.id,
        req.params.publicId,
      );

      res.status(200).json({
        success: true,
        message: 'Image deleted successfully',
        data: business,
      });
    },
  );

  /**
   * Delete business
   * DELETE /api/businesses/:id
   */
  static deleteBusiness = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const result = await BusinessService.deleteBusiness(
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
