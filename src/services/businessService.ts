import { Business, IImage } from '../models/Business';
import { AppError } from '../utils/errors';
import {
  uploadMultipleImagesToCloudinary,
  deleteImageFromCloudinary,
} from '../utils/cloudinary';

export interface CreateBusinessDTO {
  name: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  phone: string;
  email: string;
}

export interface UpdateBusinessDTO {
  name?: string;
  description?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  phone?: string;
  email?: string;
}

export class BusinessService {
  /**
   * Create new business
   */
  static async createBusiness(
    ownerId: string,
    data: CreateBusinessDTO,
    imageBuffers?: Buffer[],
  ) {
    // Create business
    const business = new Business({
      ...data,
      owner: ownerId,
      images: [],
    });

    // Upload images if provided
    if (imageBuffers && imageBuffers.length > 0) {
      if (imageBuffers.length > 3) {
        throw new AppError(400, 'Maximum 3 images allowed');
      }

      const uploadedImages = await uploadMultipleImagesToCloudinary(
        imageBuffers,
        'sport_api/businesses',
      );
      business.images = uploadedImages;
    }

    await business.save();
    return business;
  }

  /**
   * Get all businesses
   */
  static async getAllBusinesses(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const businesses = await Business.find()
      .populate('owner', 'name email phone')
      .skip(skip)
      .limit(limit);

    const total = await Business.countDocuments();

    return {
      businesses,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get business by ID
   */
  static async getBusinessById(businessId: string) {
    const business = await Business.findById(businessId).populate(
      'owner',
      'name email phone',
    );

    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    return business;
  }

  /**
   * Get businesses by owner
   */
  static async getBusinessesByOwner(ownerId: string) {
    const businesses = await Business.find({ owner: ownerId });
    return businesses;
  }

  /**
   * Update business
   */
  static async updateBusiness(
    businessId: string,
    ownerId: string,
    data: UpdateBusinessDTO,
    imageBuffers?: Buffer[],
  ) {
    const business = await Business.findById(businessId);

    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to update this business');
    }

    // Update fields
    Object.assign(business, data);

    // Handle images if provided
    if (imageBuffers && imageBuffers.length > 0) {
      if (imageBuffers.length + business.images.length > 3) {
        throw new AppError(400, 'Maximum 3 images allowed');
      }

      const uploadedImages = await uploadMultipleImagesToCloudinary(
        imageBuffers,
        'sport_api/businesses',
      );
      business.images.push(...uploadedImages);
    }

    await business.save();
    return business;
  }

  /**
   * Delete business image
   */
  static async deleteBusinessImage(businessId: string, ownerId: string, publicId: string) {
    const business = await Business.findById(businessId);

    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to update this business');
    }

    const imageIndex = business.images.findIndex(
      (img) => img.public_id === publicId,
    );

    if (imageIndex === -1) {
      throw new AppError(404, 'Image not found');
    }

    // Delete from Cloudinary
    await deleteImageFromCloudinary(publicId);

    // Remove from database
    business.images.splice(imageIndex, 1);
    await business.save();

    return business;
  }

  /**
   * Delete business
   */
  static async deleteBusiness(businessId: string, ownerId: string) {
    const business = await Business.findById(businessId);

    if (!business) {
      throw new AppError(404, 'Business not found');
    }

    if (business.owner.toString() !== ownerId) {
      throw new AppError(403, 'Not authorized to delete this business');
    }

    // Delete all images from Cloudinary
    for (const image of business.images) {
      await deleteImageFromCloudinary(image.public_id);
    }

    await Business.findByIdAndDelete(businessId);
    return { message: 'Business deleted successfully' };
  }
}
