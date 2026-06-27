/**
 * routes/authRoutes.js
 * Authentication routes
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const { register, login, getProfile, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// ─── Validation Rules ─────────────────────────────────────────────────────────

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email')
    .trim()
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('city')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('City name too long'),
];

const loginValidation = [
  body('email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post('/register', registerValidation, register);

/**
 * POST /api/auth/login
 * Authenticate and receive a JWT token
 */
router.post('/login', loginValidation, login);

/**
 * GET /api/auth/profile
 * Get the logged-in user's profile
 */
router.get('/profile', protect, getProfile);

/**
 * PUT /api/auth/profile
 * Update the logged-in user's profile
 */
router.put('/profile', protect, updateProfile);

module.exports = router;
