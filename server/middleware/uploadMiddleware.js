/**
 * middleware/uploadMiddleware.js
 * Multer + Cloudinary upload middleware for citizen reports
 */

const multer     = require('multer');
const streamifier = require('streamifier');
const { cloudinary } = require('../config/cloudinary');

// ─── Allowed MIME types ───────────────────────────────────────────────────────
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// ─── Use memory storage (buffer → Cloudinary stream) ─────────────────────────
const storage = multer.memoryStorage();

// ─── File filter ──────────────────────────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

// ─── Multer instance ──────────────────────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize : MAX_FILE_SIZE,
    files    : 4, // Maximum 4 images per report
  },
});

/**
 * uploadToCloudinary
 * Streams a file buffer to Cloudinary and returns the result.
 *
 * @param {Buffer} buffer     - File buffer from Multer
 * @param {string} folder     - Cloudinary folder name
 * @param {string} publicId   - Optional custom public ID
 * @returns {Promise<object>} - Cloudinary upload result
 */
const uploadToCloudinary = (buffer, folder = 'ecoecho_reports', publicId = null) => {
  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1200, height: 900, crop: 'limit', quality: 'auto' }],
      ...(publicId && { public_id: publicId }),
    };

    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

/**
 * deleteFromCloudinary
 * Deletes an image from Cloudinary by public ID.
 *
 * @param {string} publicId - Cloudinary public ID
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('[Cloudinary] Delete error:', error.message);
    throw error;
  }
};

// ─── Middleware Exports ───────────────────────────────────────────────────────

/**
 * uploadSingle — Single image upload
 * Field name: 'image'
 */
const uploadSingle = upload.single('image');

/**
 * uploadMultiple — Up to 4 images
 * Field name: 'images'
 */
const uploadMultiple = upload.array('images', 4);

module.exports = {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadToCloudinary,
  deleteFromCloudinary,
};
