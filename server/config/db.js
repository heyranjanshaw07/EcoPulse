/**
 * config/db.js
 * MongoDB Atlas connection using Mongoose
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas
 * Uses MONGO_URI from environment variables
 * Gracefully warns (does not exit) when MONGO_URI is missing — allows
 * the server to serve non-DB endpoints (health, prediction math, storytelling).
 * In production, always provide a valid MONGO_URI.
 */
const connectDB = async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('<') ) {
    console.warn('[MongoDB] ⚠️  MONGO_URI not set. DB-dependent routes will not work.');
    console.warn('[MongoDB]    Add your MongoDB Atlas URI to the .env file.');
    return; // Non-fatal in dev — server still starts
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[MongoDB] ✅ Connected: ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Disconnected. Attempting reconnect...');
    });
    mongoose.connection.on('reconnected', () => {
      console.log('[MongoDB] Reconnected successfully');
    });
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Connection error:', err.message);
    });

  } catch (error) {
    console.error(`[MongoDB] ❌ Connection failed: ${error.message}`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1); // Fatal only in production
    } else {
      console.warn('[MongoDB]    Server running without DB. Fix MONGO_URI to enable data persistence.');
    }
  }
};

module.exports = connectDB;
