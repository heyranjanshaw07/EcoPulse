/**
 * routes/userRoutes.js
 * User management routes
 */

const express = require('express');
const router  = express.Router();

const {
  getAllUsers,
  getUserById,
  addUserPoints,
  getUserLeaderboard,
  deleteUser,
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * GET /api/users/leaderboard
 * Top users ranked by eco points
 */
router.get('/leaderboard', getUserLeaderboard);

/**
 * GET /api/users
 * All users — admin only
 */
router.get('/', protect, authorize('admin'), getAllUsers);

/**
 * GET /api/users/:id
 * Single user profile
 */
router.get('/:id', protect, getUserById);

/**
 * PATCH /api/users/:id/points
 * Add points to a user — admin only
 */
router.patch('/:id/points', protect, authorize('admin'), addUserPoints);

/**
 * DELETE /api/users/:id
 * Soft-delete a user — admin only
 */
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
