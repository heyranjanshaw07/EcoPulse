/**
 * controllers/festivalController.js
 * Festival CRUD + City Comparison + Timeline
 */

const { validationResult } = require('express-validator');
const Festival             = require('../models/Festival');
const Leaderboard          = require('../models/Leaderboard');
const { createError }      = require('../middleware/errorMiddleware');
const { compareCities }    = require('../services/pollutionService');
const { generateSyntheticTimeline } = require('../services/pollutionService');
const { calculateEcoScore } = require('../utils/scoreCalculator');

/**
 * @desc    Get all festivals (with pagination, filtering)
 * @route   GET /api/festivals
 * @access  Public
 */
const getFestivals = async (req, res, next) => {
  try {
    const page     = parseInt(req.query.page)  || 1;
    const limit    = parseInt(req.query.limit) || 10;
    const skip     = (page - 1) * limit;
    const { city, festival, year, sort } = req.query;

    // ─── Build filter ─────────────────────────────────────────────────
    const filter = { isPublic: true };
    if (city)     filter.city         = new RegExp(city,     'i');
    if (festival) filter.festivalName = new RegExp(festival, 'i');
    if (year)     filter.startDate    = {
      $gte: new Date(`${year}-01-01`),
      $lte: new Date(`${year}-12-31`),
    };

    // ─── Sort options ─────────────────────────────────────────────────
    const sortMap = {
      newest    : { startDate  : -1 },
      oldest    : { startDate  :  1 },
      highestAQI: { aqi        : -1 },
      worstRisk : { riskScore  : -1 },
      bestEco   : { ecoScore   : -1 },
    };
    const sortOption = sortMap[sort] || { startDate: -1 };

    const [festivals, total] = await Promise.all([
      Festival.find(filter)
        .populate('createdBy', 'name avatar')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .select('-timeline'), // Exclude heavy timeline data in list view
      Festival.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count  : festivals.length,
      total,
      page,
      pages  : Math.ceil(total / limit),
      festivals,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single festival by ID
 * @route   GET /api/festivals/:id
 * @access  Public
 */
const getFestivalById = async (req, res, next) => {
  try {
    const festival = await Festival.findById(req.params.id)
      .populate('createdBy', 'name avatar email');

    if (!festival) return next(createError('Festival not found.', 404));

    // ─── Generate timeline if empty ───────────────────────────────────
    if (!festival.timeline || festival.timeline.length === 0) {
      festival.timeline = generateSyntheticTimeline(festival.aqi, festival.noise, festival.waste);
    }

    res.json({ success: true, festival });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new festival record
 * @route   POST /api/festivals
 * @access  Private
 */
const createFestival = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const festivalData = { ...req.body, createdBy: req.user._id };

    // ─── Compute eco score ────────────────────────────────────────────
    festivalData.ecoScore = calculateEcoScore({
      aqi         : festivalData.aqi,
      noise       : festivalData.noise,
      recoveryRate: festivalData.recoveryRate || 0,
    });

    const festival = await Festival.create(festivalData);

    // ─── Update / create leaderboard entry ────────────────────────────
    await updateLeaderboard(festival);

    // ─── Socket.IO broadcast ──────────────────────────────────────────
    const io = req.app.get('io');
    if (io) {
      io.to(festival.city).emit('festival:new', {
        festivalName: festival.festivalName,
        city        : festival.city,
        aqi         : festival.aqi,
      });
    }

    res.status(201).json({ success: true, message: 'Festival created successfully', festival });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a festival
 * @route   PUT /api/festivals/:id
 * @access  Private
 */
const updateFestival = async (req, res, next) => {
  try {
    const festival = await Festival.findById(req.params.id);
    if (!festival) return next(createError('Festival not found.', 404));

    // Only owner or admin can edit
    if (
      festival.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(createError('Not authorized to update this festival.', 403));
    }

    const updated = await Festival.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Festival updated', festival: updated });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a festival
 * @route   DELETE /api/festivals/:id
 * @access  Private
 */
const deleteFestival = async (req, res, next) => {
  try {
    const festival = await Festival.findById(req.params.id);
    if (!festival) return next(createError('Festival not found.', 404));

    if (
      festival.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(createError('Not authorized to delete this festival.', 403));
    }

    await festival.deleteOne();

    res.json({ success: true, message: 'Festival deleted successfully.' });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Compare two cities' festival metrics
 * @route   GET /api/festivals/compare?city1=Kolkata&city2=Delhi
 * @access  Public
 */
const compareCitiesFestivals = async (req, res, next) => {
  try {
    const { city1, city2 } = req.query;

    if (!city1 || !city2) {
      return next(createError('Both city1 and city2 query params are required.', 400));
    }

    const comparison = await compareCities(city1, city2);

    res.json({ success: true, comparison });

  } catch (error) {
    next(error);
  }
};

// ─── Internal Helper ──────────────────────────────────────────────────────────
const updateLeaderboard = async (festival) => {
  try {
    await Leaderboard.findOneAndUpdate(
      { city: festival.city },
      {
        $set: {
          currentAQI  : festival.aqi,
          currentNoise: festival.noise,
          currentWaste: festival.waste,
          recoveryRate: festival.recoveryRate || 0,
          ecoScore    : festival.ecoScore     || 0,
          lastUpdated : new Date(),
        },
        $push: {
          festivalHistory: {
            $each  : [{ festivalName: festival.festivalName, year: new Date(festival.startDate).getFullYear(), peakAQI: festival.aqi, ecoScore: festival.ecoScore }],
            $slice : -10, // Keep last 10
          },
        },
      },
      { upsert: true, new: true }
    );

    await Leaderboard.refreshRanks();
  } catch (err) {
    console.warn('[Festival Controller] Leaderboard update failed:', err.message);
  }
};

module.exports = {
  getFestivals,
  getFestivalById,
  createFestival,
  updateFestival,
  deleteFestival,
  compareCitiesFestivals,
};
