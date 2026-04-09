import { UploadApiResponse } from 'cloudinary';
import cloudinary from '../config/cloudinary';

/**
 * Upload image buffer to Cloudinary
 * @param buffer - Image buffer from multer
 * @param folder - Cloudinary folder path
 * @returns Promise with secure_url and public_id
 */
export const uploadImageToCloudinary = async (
  buffer: Buffer,
  folder: string,
): Promise<{ secure_url: string; public_id: string }> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error: any, result?: UploadApiResponse) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      },
    );

    uploadStream.end(buffer);
  });
};

/**
 * Delete image from Cloudinary
 * @param publicId - Cloudinary public_id
 * @returns Promise with deletion result
 */
export const deleteImageFromCloudinary = async (
  publicId: string,
): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    throw error;
  }
};

/**
 * Upload multiple images to Cloudinary
 * @param buffers - Array of image buffers
 * @param folder - Cloudinary folder path
 * @returns Promise with array of { secure_url, public_id }
 */
export const uploadMultipleImagesToCloudinary = async (
  buffers: Buffer[],
  folder: string,
): Promise<{ secure_url: string; public_id: string }[]> => {
  const uploadPromises = buffers.map((buffer) =>
    uploadImageToCloudinary(buffer, folder),
  );
  return Promise.all(uploadPromises);
};
