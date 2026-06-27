/**
 * config/cloudinary.js
 * Cloudinary SDK configuration
 */

const cloudinary = require('cloudinary').v2;

/**
 * Configure Cloudinary with credentials from environment
 * Called once at startup
 */
cloudinary.config({
  cloud_name : process.env.CLOUDINARY_NAME,
  api_key    : process.env.CLOUDINARY_API_KEY,
  api_secret : process.env.CLOUDINARY_SECRET,
  secure     : true, // Always use HTTPS
});

/**
 * Test Cloudinary connection (optional, call in startup)
 */
const testCloudinaryConnection = async () => {
  try {
    await cloudinary.api.ping();
    console.log('[Cloudinary] Connected successfully');
  } catch (error) {
    console.warn('[Cloudinary] Connection warning:', error.message);
    // Non-fatal — app can still run without image uploads
  }
};

module.exports = { cloudinary, testCloudinaryConnection };
