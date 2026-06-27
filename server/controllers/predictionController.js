/**
 * controllers/predictionController.js
 * Festival environmental impact prediction engine
 */

const { validationResult }           = require('express-validator');
const { calculatePrediction }        = require('../utils/scoreCalculator');
const { generateAIPredictionNarrative } = require('../services/aiService');
const { getWeatherByCity }           = require('../services/weatherService');
const { createError }                = require('../middleware/errorMiddleware');

/**
 * @desc    Generate festival impact prediction
 * @route   POST /api/predict
 * @access  Public
 *
 * Input:  { city, festival, crowdSize, firecrackerLevel, weather, duration }
 * Output: { predictedAQI, predictedNoise, predictedWaste, riskScore, ... }
 */
const predict = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const {
      city,
      festival      = 'Local Festival',
      crowdSize,
      firecrackerLevel,
      weather,
      duration,
      useRealWeather = false,
    } = req.body;

    let finalWeather = weather;

    // ─── Optionally fetch real weather ────────────────────────────────
    if (useRealWeather) {
      try {
        const realWeather = await getWeatherByCity(city);
        finalWeather = realWeather.condition;
      } catch {
        // Use provided weather as fallback
      }
    }

    // ─── Compute prediction ───────────────────────────────────────────
    const prediction = calculatePrediction({
      city,
      crowdSize,
      firecrackerLevel,
      weather : finalWeather,
      duration,
    });

    // ─── Generate AI narrative ────────────────────────────────────────
    const narrative = await generateAIPredictionNarrative(prediction, {
      city, festival, crowdSize, firecrackerLevel, weather: finalWeather, duration,
    });

    // ─── Build response ───────────────────────────────────────────────
    res.json({
      success: true,
      prediction: {
        // ── Outputs ──
        predictedAQI          : prediction.predictedAQI,
        predictedNoise        : prediction.predictedNoise,
        predictedWaste        : prediction.predictedWaste,
        aqiIncrease           : prediction.aqiIncrease,
        noiseIncrease         : prediction.noiseIncrease,
        riskScore             : prediction.riskScore,
        riskLabel             : prediction.riskLabel,
        carbonEstimate        : prediction.carbonEstimate,
        estimatedRecoveryDays : prediction.estimatedRecoveryDays,
        // ── AI Narrative ──
        narrative,
        // ── Inputs echo ──
        inputs: { city, festival, crowdSize, firecrackerLevel, weather: finalWeather, duration },
        // ── Meta ──
        computedAt: new Date(),
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get city-comparison prediction
 * @route   POST /api/predict/compare
 * @access  Public
 */
const predictCompare = async (req, res, next) => {
  try {
    const { cities, crowdSize = 100000, firecrackerLevel = 7, weather = 'Clear', duration = 3 } = req.body;

    if (!cities || !Array.isArray(cities) || cities.length < 2) {
      return next(createError('Provide at least 2 cities in the cities array.', 400));
    }

    const predictions = cities.map(city =>
      calculatePrediction({ city, crowdSize, firecrackerLevel, weather, duration })
    );

    const results = cities.map((city, i) => ({
      city,
      ...predictions[i],
    }));

    // ─── Rank by risk ──────────────────────────────────────────────────
    results.sort((a, b) => b.riskScore - a.riskScore);
    results.forEach((r, i) => { r.rank = i + 1; });

    res.json({ success: true, comparison: results });

  } catch (error) {
    next(error);
  }
};

module.exports = { predict, predictCompare };
