/**
 * controllers/storyController.js
 * AI + Rule-based environmental storytelling
 */

const { validationResult } = require('express-validator');
const { generateAIStory }  = require('../services/aiService');
const User                 = require('../models/User');
const { createError }      = require('../middleware/errorMiddleware');

/**
 * @desc    Generate environmental impact story from metrics
 * @route   POST /api/story
 * @access  Public
 *
 * Input:  { aqi, noise, waste, recovery, city, festival }
 * Output: { stories[], summary, source }
 */
const generateStory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const {
      aqi,
      noise,
      waste,
      recovery = 75,
      city     = 'the city',
      festival = 'the festival',
    } = req.body;

    // ─── Generate story (AI or rule-based) ────────────────────────────
    const result = await generateAIStory({ aqi, noise, waste, recovery, city, festival });

    // ─── Track sharing points for authenticated users ──────────────────
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { points: 25, storiesShared: 1 },
      });
    }

    res.json({
      success: true,
      data   : {
        stories : result.stories,
        summary : result.summary,
        source  : result.source,
        inputs  : { aqi, noise, waste, recovery, city, festival },
        generatedAt: new Date(),
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get shareable social text for a story
 * @route   POST /api/story/share
 * @access  Public
 */
const getShareText = async (req, res, next) => {
  try {
    const { aqi, noise, waste, city, festival, platform = 'whatsapp' } = req.body;

    if (!aqi || !noise || !waste) {
      return next(createError('aqi, noise, and waste are required.', 400));
    }

    const text = `🌿 EcoEcho Festival Alert — ${festival || 'Festival'} in ${city || 'India'}\n\n` +
      `🌫️ Air Quality: ${aqi} AQI\n` +
      `🔊 Noise Level: ${noise} dB\n` +
      `🗑️ Waste Generated: ${waste} T\n\n` +
      `Track festival impacts at EcoEcho. #EcoEcho #FestivalImpact #Environment #Sustainability`;

    const encoded = encodeURIComponent(text);

    const shareUrls = {
      whatsapp: `https://wa.me/?text=${encoded}`,
      twitter : `https://twitter.com/intent/tweet?text=${encoded}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=https://ecoecho.app&quote=${encoded}`,
    };

    res.json({
      success  : true,
      text,
      shareUrl : shareUrls[platform] || shareUrls.whatsapp,
      shareUrls,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { generateStory, getShareText };
