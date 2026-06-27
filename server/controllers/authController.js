/**
 * controllers/authController.js
 * Authentication: Register, Login, Get Profile, Refresh Token
 */

const { validationResult } = require('express-validator');
const User                 = require('../models/User');
const { generateToken, cookieOptions } = require('../utils/generateToken');
const { createError }      = require('../middleware/errorMiddleware');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    // ─── Validate input ───────────────────────────────────────────────
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const { name, email, password, city } = req.body;

    // ─── Check for existing user ──────────────────────────────────────
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(createError('An account with this email already exists.', 409));
    }

    // ─── Create user ──────────────────────────────────────────────────
    const user = await User.create({ name, email: email.toLowerCase(), password, city });

    // ─── Generate token ───────────────────────────────────────────────
    const token = generateToken(user._id, user.role);

    // ─── Respond ──────────────────────────────────────────────────────
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        _id   : user._id,
        name  : user.name,
        email : user.email,
        role  : user.role,
        points: user.points,
        badges: user.badges,
        level : user.level,
        city  : user.city,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const { email, password } = req.body;

    // ─── Find user (include password for comparison) ───────────────────
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return next(createError('Invalid email or password.', 401));
    }

    if (!user.isActive) {
      return next(createError('Your account has been deactivated.', 403));
    }

    // ─── Update last login ────────────────────────────────────────────
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        _id        : user._id,
        name       : user.name,
        email      : user.email,
        role       : user.role,
        avatar     : user.avatar,
        points     : user.points,
        badges     : user.badges,
        level      : user.level,
        city       : user.city,
        lastLogin  : user.lastLogin,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return next(createError('User not found.', 404));
    }

    res.json({
      success: true,
      user: {
        _id          : user._id,
        name         : user.name,
        email        : user.email,
        role         : user.role,
        avatar       : user.avatar,
        points       : user.points,
        badges       : user.badges,
        level        : user.level,
        city         : user.city,
        reportsCount : user.reportsCount,
        pledgesCount : user.pledgesCount,
        storiesShared: user.storiesShared,
        createdAt    : user.createdAt,
        lastLogin    : user.lastLogin,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update logged-in user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, city, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { name, city, avatar } },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Profile updated', user });

  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile };
