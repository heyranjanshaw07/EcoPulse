/**
 * routes/storyRoutes.js
 * AI storytelling routes
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const { generateStory, getShareText } = require('../controllers/storyController');
const { optionalAuth }                = require('../middleware/authMiddleware');

// ─── Validation ───────────────────────────────────────────────────────────────
const storyValidation = [
  body('aqi')
    .isNumeric().withMessage('AQI must be a number')
    .isFloat({ min: 0, max: 1000 }).withMessage('AQI must be between 0 and 1000'),
  body('noise')
    .isNumeric().withMessage('Noise must be a number')
    .isFloat({ min: 0, max: 200 }).withMessage('Noise must be 0–200 dB'),
  body('waste')
    .isNumeric().withMessage('Waste must be a number')
    .isFloat({ min: 0 }).withMessage('Waste must be non-negative'),
  body('recovery')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Recovery must be 0–100%'),
  body('city')
    .optional()
    .trim()
    .isLength({ max: 80 }),
  body('festival')
    .optional()
    .trim()
    .isLength({ max: 100 }),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/story
 * Generate environmental impact story cards from metrics
 * Optionally authenticated — authenticated users earn 25 points
 */
router.post('/', optionalAuth, storyValidation, generateStory);

/**
 * POST /api/story/share
 * Generate shareable text for a story (WhatsApp, Twitter, etc.)
 */
router.post('/share', getShareText);

module.exports = router;
