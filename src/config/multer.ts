import multer, { StorageEngine } from 'multer';

// Memory storage - files are stored in memory (RAM)
const memoryStorage: StorageEngine = multer.memoryStorage();

// File filter for images
const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
};

// Multer upload configuration
export const upload = multer({
  storage: memoryStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per file
  },
});

// Upload single image
export const uploadSingleImage = upload.single('image');

// Upload multiple images (max 3)
export const uploadMultipleImages = upload.array('images', 3);
