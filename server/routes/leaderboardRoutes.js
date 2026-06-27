/**
 * routes/leaderboardRoutes.js
 * City environmental leaderboard routes
 */

const express = require('express');
const router  = express.Router();

const {
  getLeaderboard,
  getCityScore,
  upsertCityScore,
} = require('../controllers/leaderboardController');

const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * GET /api/leaderboard
 * Get all cities ranked by eco score
 * Query: ?limit=20&badge=Green+Hero
 */
router.get('/', getLeaderboard);

/**
 * GET /api/leaderboard/:city
 * Get a specific city's leaderboard entry
 */
router.get('/:city', getCityScore);

/**
 * POST /api/leaderboard
 * Create or update a city's leaderboard entry — admin only
 */
router.post('/', protect, authorize('admin'), upsertCityScore);

module.exports = router;
