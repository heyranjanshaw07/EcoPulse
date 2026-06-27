/**
 * utils/generateToken.js
 * JWT token generation utilities
 */

const jwt = require('jsonwebtoken');

/**
 * generateToken
 * Creates a signed JWT with user ID and role payload.
 *
 * @param {string} id   - User's MongoDB ObjectId
 * @param {string} role - User's role (user/admin/moderator)
 * @returns {string}    - Signed JWT string
 */
const generateToken = (id, role = 'user') => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
      issuer   : 'ecoecho-api',
      audience : 'ecoecho-client',
    }
  );
};

/**
 * generateRefreshToken
 * Creates a longer-lived refresh token (30 days)
 *
 * @param {string} id
 * @returns {string}
 */
const generateRefreshToken = (id) => {
  return jwt.sign(
    { id, type: 'refresh' },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

/**
 * verifyToken
 * Verifies and decodes a JWT token
 *
 * @param {string} token
 * @returns {object} Decoded payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET, {
    issuer  : 'ecoecho-api',
    audience: 'ecoecho-client',
  });
};

/**
 * cookieOptions
 * Standard httpOnly cookie options for token storage
 */
const cookieOptions = {
  httpOnly: true,
  secure  : process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge  : 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};

module.exports = { generateToken, generateRefreshToken, verifyToken, cookieOptions };
