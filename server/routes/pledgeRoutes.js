/**
 * routes/pledgeRoutes.js
 * Environmental pledge routes
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  createPledge,
  getPledges,
  getPledgeStats,
  deletePledge,
} = require('../controllers/pledgeController');

const { optionalAuth, protect } = require('../middleware/authMiddleware');

// ─── Validation ───────────────────────────────────────────────────────────────
const pledgeValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 80 }).withMessage('Name cannot exceed 80 characters'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('pledgeText')
    .trim()
    .notEmpty().withMessage('Pledge text is required')
    .isLength({ max: 1000 }).withMessage('Pledge text cannot exceed 1000 characters'),
  body('commitments')
    .optional()
    .isArray().withMessage('Commitments must be an array'),
  body('commitments.*')
    .optional()
    .isIn([
      'reduce_crackers', 'eco_idols', 'public_transport',
      'waste_segregation', 'plant_trees', 'spread_awareness', 'reduce_water_waste',
    ]).withMessage('Invalid commitment type'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/pledge/stats
 * Get pledge statistics (total, city breakdown, commitments)
 */
router.get('/stats', getPledgeStats);

/**
 * GET /api/pledge
 * Get all pledges (paginated, filterable)
 * Query: ?city=Kolkata&festival=Diwali
 */
router.get('/', getPledges);

/**
 * POST /api/pledge
 * Submit a new pledge
 * Optionally authenticated — authenticated users earn 200 points + badge
 */
router.post('/', optionalAuth, pledgeValidation, createPledge);

/**
 * DELETE /api/pledge/:id
 * Delete a pledge (owner only)
 */
router.delete('/:id', protect, deletePledge);

module.exports = router;
