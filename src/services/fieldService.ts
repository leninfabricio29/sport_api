import { Field } from '../models/Field';
import { Business } from '../models/Business';
import { AppError } from '../utils/errors';

export interface CreateFieldDTO {
  name: string;
  description?: string;
  type: string;
  capacity: number;
  pricePerHour: number;
}

export interface UpdateFieldDTO {
  name?: string;
  description?: string;
  type?: string;
  capacity?: number;
  pricePerHour?: number;
}

export class FieldService {
  /**
   * Create new field
   */
  static async createField(
    businessId: string,
    ownerId: string,
    data: CreateFieldDTO,
  ) {
    // Verify business exists and belongs to owner
    const business = await Business.findById(businessId);
    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to create field for this business');
    }

    const field = new Field({
      ...data,
      business: businessId,
    });

    await field.save();
    return field;
  }

  /**
   * Get all fields by business
   */
  static async getFieldsByBusiness(businessId: string) {
    const fields = await Field.find({ business: businessId }).populate(
      'business',
      'name',
    );

    return fields;
  }

  /**
   * Get field by ID
   */
  static async getFieldById(fieldId: string) {
    const field = await Field.findById(fieldId).populate('business', 'name');

    if (!field) {
      throw new AppError(404, 'Field not found');
    }

    return field;
  }

  /**
   * Update field
   */
  static async updateField(
    fieldId: string,
    ownerId: string,
    data: UpdateFieldDTO,
  ) {
    const field = await Field.findById(fieldId).populate('business');

    if (!field) {
      throw new AppError(404, 'Field not found');
    }

    // Verify ownership
    const business = field.business as any;
    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to update this field');
    }

    Object.assign(field, data);
    await field.save();
    return field;
  }

  /**
   * Delete field
   */
  static async deleteField(fieldId: string, ownerId: string) {
    const field = await Field.findById(fieldId).populate('business');

    if (!field) {
      throw new AppError(404, 'Field not found');
    }

    // Verify ownership
    const business = field.business as any;
    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to delete this field');
    }

    await Field.findByIdAndDelete(fieldId);
    return { message: 'Field deleted successfully' };
  }
}
