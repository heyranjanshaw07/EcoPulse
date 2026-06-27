/**
 * routes/festivalRoutes.js
 * Festival and city comparison routes
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  getFestivals,
  getFestivalById,
  createFestival,
  updateFestival,
  deleteFestival,
  compareCitiesFestivals,
} = require('../controllers/festivalController');

const { protect, optionalAuth } = require('../middleware/authMiddleware');

// ─── Validation ───────────────────────────────────────────────────────────────
const festivalValidation = [
  body('festivalName').trim().notEmpty().withMessage('Festival name is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('endDate').isISO8601().withMessage('Valid end date required'),
  body('aqi').isNumeric().withMessage('AQI must be a number').isFloat({ min: 0 }),
  body('noise').isNumeric().withMessage('Noise must be a number').isFloat({ min: 0, max: 200 }),
  body('waste').isNumeric().withMessage('Waste must be a number').isFloat({ min: 0 }),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/festivals/compare?city1=Kolkata&city2=Delhi
 * Compare environmental data between two cities
 */
router.get('/compare', compareCitiesFestivals);

/**
 * GET /api/festivals
 * Get all festivals with pagination and filtering
 */
router.get('/', optionalAuth, getFestivals);

/**
 * POST /api/festivals
 * Create a festival record
 */
router.post('/', protect, festivalValidation, createFestival);

/**
 * GET /api/festivals/:id
 * Get a specific festival with timeline
 */
router.get('/:id', optionalAuth, getFestivalById);

/**
 * PUT /api/festivals/:id
 * Update festival record (owner/admin)
 */
router.put('/:id', protect, updateFestival);

/**
 * DELETE /api/festivals/:id
 * Delete a festival (owner/admin)
 */
router.delete('/:id', protect, deleteFestival);

module.exports = router;
