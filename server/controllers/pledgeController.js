/**
 * controllers/pledgeController.js
 * Environmental pledge management
 */

const { validationResult }   = require('express-validator');
const Pledge                 = require('../models/Pledge');
const User                   = require('../models/User');
const { createError }        = require('../middleware/errorMiddleware');
const { incrementPledgeCount } = require('./leaderboardController');

/**
 * @desc    Submit an environmental pledge
 * @route   POST /api/pledge
 * @access  Public (authenticated users earn points)
 */
const createPledge = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const {
      name,
      city,
      pledgeText,
      commitments = [],
      festivalName,
      isPublic    = true,
    } = req.body;

    // ─── Create pledge ────────────────────────────────────────────────
    const pledge = await Pledge.create({
      name,
      city,
      pledgeText,
      commitments,
      festivalName,
      isPublic,
      user        : req.user?._id,
      pointsAwarded: 200,
    });

    // ─── Award points to authenticated user ───────────────────────────
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { points: 200, pledgesCount: 1 },
      });

      // ─── Auto-award "Earth Protector" badge if eligible ───────────
      const user = await User.findById(req.user._id);
      if (user && user.points >= 200 && !user.badges.some(b => b.name === 'Earth Protector')) {
        await user.awardBadge({
          name       : 'Earth Protector',
          icon       : '🛡️',
          description: 'Took the green pledge and committed to eco-friendly celebrations',
        });
      }
    }

    // ─── Update city pledge count in leaderboard ──────────────────────
    await incrementPledgeCount(city);

    // ─── Emit Socket.IO event ─────────────────────────────────────────
    const io = req.app.get('io');
    if (io) {
      io.emit('pledge:new', { name, city, commitments: commitments.length });
    }

    res.status(201).json({
      success: true,
      message: 'Pledge submitted! You earned +200 eco points and an Earth Protector badge 🛡️',
      pledge,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all pledges (filterable by city)
 * @route   GET /api/pledge
 * @access  Public
 */
const getPledges = async (req, res, next) => {
  try {
    const page    = parseInt(req.query.page)  || 1;
    const limit   = parseInt(req.query.limit) || 20;
    const skip    = (page - 1) * limit;
    const { city, festival } = req.query;

    const filter = { isPublic: true };
    if (city)     filter.city        = new RegExp(city,     'i');
    if (festival) filter.festivalName= new RegExp(festival, 'i');

    const [pledges, total] = await Promise.all([
      Pledge.find(filter)
        .populate('user', 'name avatar city')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Pledge.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count  : pledges.length,
      total,
      page,
      pages  : Math.ceil(total / limit),
      pledges,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get pledge stats (total count, city breakdown)
 * @route   GET /api/pledge/stats
 * @access  Public
 */
const getPledgeStats = async (req, res, next) => {
  try {
    const [total, cityBreakdown, commitmentBreakdown] = await Promise.all([
      Pledge.countDocuments(),
      Pledge.aggregate([
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Pledge.aggregate([
        { $unwind: '$commitments' },
        { $group: { _id: '$commitments', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        total,
        cityBreakdown,
        commitmentBreakdown,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a pledge (owner only)
 * @route   DELETE /api/pledge/:id
 * @access  Private
 */
const deletePledge = async (req, res, next) => {
  try {
    const pledge = await Pledge.findById(req.params.id);
    if (!pledge) return next(createError('Pledge not found.', 404));

    if (!req.user || pledge.user?.toString() !== req.user._id.toString()) {
      return next(createError('Not authorized to delete this pledge.', 403));
    }

    await pledge.deleteOne();
    res.json({ success: true, message: 'Pledge removed.' });

  } catch (error) {
    next(error);
  }
};

module.exports = { createPledge, getPledges, getPledgeStats, deletePledge };
