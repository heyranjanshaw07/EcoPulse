/**
 * services/cloudinaryService.js
 * Cloudinary file management service
 */

const { cloudinary } = require('../config/cloudinary');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/uploadMiddleware');

/**
 * uploadImage
 * Uploads a single image buffer to Cloudinary.
 *
 * @param {Buffer} buffer
 * @param {string} folder
 * @returns {object} { url, publicId, width, height, format }
 */
const uploadImage = async (buffer, folder = process.env.CLOUDINARY_FOLDER || 'ecoecho_reports') => {
  const result = await uploadToCloudinary(buffer, folder);

  return {
    url      : result.secure_url,
    publicId : result.public_id,
    width    : result.width,
    height   : result.height,
    format   : result.format,
    bytes    : result.bytes,
    createdAt: result.created_at,
  };
};

/**
 * uploadMultipleImages
 * Uploads multiple image buffers in parallel.
 *
 * @param {Buffer[]} buffers
 * @param {string}   folder
 * @returns {Array<object>}
 */
const uploadMultipleImages = async (buffers, folder) => {
  const uploads = buffers.map(buf => uploadImage(buf, folder));
  return Promise.all(uploads);
};

/**
 * deleteImage
 * Deletes a single image from Cloudinary.
 *
 * @param {string} publicId
 */
const deleteImage = async (publicId) => {
  return deleteFromCloudinary(publicId);
};

/**
 * deleteMultipleImages
 * Deletes multiple images by their public IDs.
 *
 * @param {string[]} publicIds
 */
const deleteMultipleImages = async (publicIds) => {
  const deletes = publicIds.map(id => deleteImage(id));
  return Promise.allSettled(deletes);
};

/**
 * getImageInfo
 * Fetches metadata for an uploaded image.
 *
 * @param {string} publicId
 * @returns {object}
 */
const getImageInfo = async (publicId) => {
  return cloudinary.api.resource(publicId);
};

/**
 * generateThumbnailUrl
 * Returns a transformed thumbnail URL for an existing Cloudinary image.
 *
 * @param {string} url        - Original Cloudinary URL
 * @param {number} width
 * @param {number} height
 * @returns {string}          - Transformed URL
 */
const generateThumbnailUrl = (url, width = 300, height = 200) => {
  if (!url || !url.includes('cloudinary')) return url;
  return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill,q_auto/`);
};

module.exports = {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
  getImageInfo,
  generateThumbnailUrl,
};
