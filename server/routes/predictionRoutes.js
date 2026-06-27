/**
 * routes/predictionRoutes.js
 * Festival impact prediction routes
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const { predict, predictCompare } = require('../controllers/predictionController');

// ─── Validation ───────────────────────────────────────────────────────────────
const predictValidation = [
  body('city').trim().notEmpty().withMessage('City is required'),
  body('crowdSize')
    .isInt({ min: 100, max: 10_000_000 })
    .withMessage('Crowd size must be between 100 and 10,000,000'),
  body('firecrackerLevel')
    .isFloat({ min: 0, max: 10 })
    .withMessage('Firecracker level must be 0–10'),
  body('weather')
    .isIn(['Clear', 'Partly Cloudy', 'Foggy', 'Windy', 'Humid', 'Rainy'])
    .withMessage('Invalid weather condition'),
  body('duration')
    .isInt({ min: 1, max: 30 })
    .withMessage('Duration must be 1–30 days'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/predict
 * Generate festival environmental impact prediction
 */
router.post('/', predictValidation, predict);

/**
 * POST /api/predict/compare
 * Compare predictions across multiple cities
 */
router.post('/compare', predictCompare);

module.exports = router;
