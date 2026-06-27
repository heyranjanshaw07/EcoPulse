/**
 * controllers/userController.js
 * User management: list users, get user, update points, award badges
 */

const User        = require('../models/User');
const { createError } = require('../middleware/errorMiddleware');

/**
 * @desc    Get all users (admin only)
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({ isActive: true })
        .select('-password')
        .sort({ points: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments({ isActive: true }),
    ]);

    res.json({
      success : true,
      count   : users.length,
      total,
      page,
      pages   : Math.ceil(total / limit),
      users,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single user by ID
 * @route   GET /api/users/:id
 * @access  Private
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) return next(createError('User not found.', 404));

    res.json({ success: true, user });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add points to a user
 * @route   PATCH /api/users/:id/points
 * @access  Private/Admin
 */
const addUserPoints = async (req, res, next) => {
  try {
    const { points, reason } = req.body;

    if (!points || points <= 0) {
      return next(createError('Points must be a positive number.', 400));
    }

    const user = await User.findById(req.params.id);
    if (!user) return next(createError('User not found.', 404));

    const newTotal = await user.addPoints(points);

    // ─── Auto-award badges based on points ────────────────────────────
    if (newTotal >= 500 && !user.badges.some(b => b.name === 'Green Hero')) {
      await user.awardBadge({ name: 'Green Hero', icon: '🌍', description: 'Reduced personal carbon footprint by 50%' });
    } else if (newTotal >= 300 && !user.badges.some(b => b.name === 'Eco Warrior')) {
      await user.awardBadge({ name: 'Eco Warrior', icon: '⚡', description: 'Reported 10+ environmental violations' });
    } else if (newTotal >= 200 && !user.badges.some(b => b.name === 'Earth Protector')) {
      await user.awardBadge({ name: 'Earth Protector', icon: '🛡️', description: 'Participated in 5 green initiatives' });
    }

    res.json({
      success   : true,
      message   : `+${points} points awarded${reason ? ` for: ${reason}` : ''}`,
      newTotal,
      level     : user.level,
      badges    : user.badges,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top users leaderboard
 * @route   GET /api/users/leaderboard
 * @access  Public
 */
const getUserLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const users = await User.find({ isActive: true })
      .select('name avatar points badges city level')
      .sort({ points: -1 })
      .limit(limit);

    const ranked = users.map((user, index) => ({
      rank  : index + 1,
      _id   : user._id,
      name  : user.name,
      avatar: user.avatar,
      points: user.points,
      badges: user.badges,
      city  : user.city,
      level : user.level,
    }));

    res.json({ success: true, users: ranked });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user (admin only)
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError('User not found.', 404));

    // Soft delete — set isActive to false
    user.isActive = false;
    await user.save();

    res.json({ success: true, message: 'User deactivated successfully.' });

  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, addUserPoints, getUserLeaderboard, deleteUser };
