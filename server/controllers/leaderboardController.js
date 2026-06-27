/**
 * controllers/leaderboardController.js
 * City environmental leaderboard management
 */

const Leaderboard     = require('../models/Leaderboard');
const { createError } = require('../middleware/errorMiddleware');
const { calculateEcoScore } = require('../utils/scoreCalculator');

/**
 * @desc    Get city leaderboard (ranked by eco score)
 * @route   GET /api/leaderboard
 * @access  Public
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const limit  = parseInt(req.query.limit) || 20;
    const badge  = req.query.badge; // Filter by badge type

    const filter = {};
    if (badge) filter.badge = badge;

    const cities = await Leaderboard.find(filter)
      .sort({ ecoScore: -1, recoveryRate: -1 })
      .limit(limit);

    // ─── Assign ranks ─────────────────────────────────────────────────
    const ranked = cities.map((city, index) => ({
      rank          : index + 1,
      city          : city.city,
      state         : city.state,
      badge         : city.badge,
      ecoScore      : city.ecoScore,
      recoveryRate  : city.recoveryRate,
      aqiRecovery   : city.aqiRecovery,
      noiseRecovery : city.noiseRecovery,
      wasteRecovery : city.wasteRecovery,
      currentAQI    : city.currentAQI,
      pledgeCount   : city.pledgeCount,
      lastUpdated   : city.lastUpdated,
      medal         : index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null,
    }));

    res.json({
      success: true,
      count  : ranked.length,
      leaderboard: ranked,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single city's leaderboard entry
 * @route   GET /api/leaderboard/:city
 * @access  Public
 */
const getCityScore = async (req, res, next) => {
  try {
    const city = await Leaderboard.findOne({
      city: new RegExp(`^${req.params.city}$`, 'i'),
    });

    if (!city) return next(createError(`No leaderboard data found for: ${req.params.city}`, 404));

    res.json({ success: true, city });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update or create leaderboard entry for a city
 * @route   POST /api/leaderboard
 * @access  Private/Admin
 */
const upsertCityScore = async (req, res, next) => {
  try {
    const {
      city, state,
      currentAQI, currentNoise, currentWaste,
      recoveryRate, aqiRecovery, noiseRecovery, wasteRecovery,
    } = req.body;

    if (!city) return next(createError('City name is required.', 400));

    // ─── Compute eco score ────────────────────────────────────────────
    const ecoScore = calculateEcoScore({
      aqi         : currentAQI   || 0,
      noise       : currentNoise || 0,
      recoveryRate: recoveryRate || 0,
    });

    const entry = await Leaderboard.findOneAndUpdate(
      { city: new RegExp(`^${city}$`, 'i') },
      {
        $set: {
          city, state,
          currentAQI, currentNoise, currentWaste,
          recoveryRate, aqiRecovery, noiseRecovery, wasteRecovery,
          ecoScore,
          lastUpdated: new Date(),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    // ─── Refresh all ranks after update ───────────────────────────────
    await Leaderboard.refreshRanks();

    res.status(201).json({ success: true, message: 'Leaderboard updated', entry });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Increment pledge count for a city
 * @route   PATCH /api/leaderboard/:city/pledge
 * @access  Internal / Called from pledge controller
 */
const incrementPledgeCount = async (city) => {
  await Leaderboard.findOneAndUpdate(
    { city: new RegExp(`^${city}$`, 'i') },
    { $inc: { pledgeCount: 1 } },
    { upsert: true }
  );
};

module.exports = { getLeaderboard, getCityScore, upsertCityScore, incrementPledgeCount };
