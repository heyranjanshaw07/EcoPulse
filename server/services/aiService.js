/**
 * services/aiService.js
 * Google Gemini AI integration for story and prediction generation
 * Falls back to rule-based engine if API is unavailable
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { generateStories, generateSummary } = require('../utils/storytellingEngine');

// ─── Initialize Gemini ────────────────────────────────────────────────────────
let genAI = null;
let model = null;

const initGemini = () => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('[AI Service] GEMINI_API_KEY not set. Using rule-based fallback.');
    return false;
  }
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('[AI Service] Gemini initialized');
    return true;
  } catch (err) {
    console.warn('[AI Service] Gemini init failed:', err.message);
    return false;
  }
};

initGemini();

/**
 * generateAIStory
 * Uses Gemini to generate a rich environmental impact narrative.
 * Falls back to rule-based engine on failure.
 *
 * @param {object} metrics - { aqi, noise, waste, recovery, city, festival }
 * @returns {object} { stories, summary, source }
 */
const generateAIStory = async (metrics) => {
  const { aqi, noise, waste, recovery, city, festival } = metrics;

  // ─── Try Gemini API ───────────────────────────────────────────────────
  if (model) {
    try {
      const prompt = `
You are an environmental impact analyst for India's festival monitoring system called EcoEcho.

Generate a concise, human-friendly environmental impact report for the following data:

City: ${city}
Festival: ${festival}
Air Quality Index (AQI): ${aqi}
Noise Level: ${noise} dB
Waste Generated: ${waste} metric tonnes
Environmental Recovery Rate: ${recovery}%

Rules:
1. Write in clear, accessible English for the general public
2. Use vivid real-world analogies (e.g., "equivalent to X cigarettes", "like a lawnmower in your bedroom")
3. Be factual but emotionally resonant
4. Include a specific action recommendation for citizens
5. Keep each section under 3 sentences
6. Return a JSON array of story objects with this structure:
[
  {
    "type": "aqi|noise|waste|recovery",
    "severity": "low|medium|high|critical",
    "icon": "emoji",
    "title": "short headline",
    "body": "2-3 sentence narrative",
    "action": "one action recommendation"
  }
]

Return ONLY the JSON array. No markdown, no explanation.
      `.trim();

      const result   = await model.generateContent(prompt);
      const response = result.response.text().trim();

      // ─── Parse JSON response ───────────────────────────────────────────
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const aiStories = JSON.parse(jsonMatch[0]);
        return {
          stories: aiStories,
          summary: generateSummary(metrics),
          source : 'gemini',
        };
      }
    } catch (aiError) {
      console.warn('[AI Service] Gemini request failed:', aiError.message);
      // Fall through to rule-based
    }
  }

  // ─── Rule-based Fallback ──────────────────────────────────────────────
  return {
    stories: generateStories(metrics),
    summary: generateSummary(metrics),
    source : 'rule-based',
  };
};

/**
 * generateAIPredictionNarrative
 * Generates a human-friendly explanation of a festival impact prediction.
 *
 * @param {object} prediction
 * @param {object} inputs
 * @returns {string} Narrative text
 */
const generateAIPredictionNarrative = async (prediction, inputs) => {
  if (!model) {
    return `Based on the parameters provided, ${inputs.festival} in ${inputs.city} is projected to generate significant environmental stress with a risk score of ${prediction.riskScore}/100. Immediate preventive measures are recommended.`;
  }

  try {
    const prompt = `
Write a 2-sentence environmental prediction summary for:
Festival: ${inputs.festival} in ${inputs.city}
Crowd: ${inputs.crowdSize.toLocaleString()} people
Firecracker intensity: ${inputs.firecrackerLevel}/10
Duration: ${inputs.duration} days
Weather: ${inputs.weather}

Predicted impact:
- AQI increase: +${prediction.aqiIncrease}
- Noise increase: +${prediction.noiseIncrease} dB
- Waste: ${prediction.predictedWaste} metric tonnes
- Risk score: ${prediction.riskScore}/100

Write in plain English. No lists. Return only the 2 sentences.
    `.trim();

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch {
    return `${inputs.festival} in ${inputs.city} is expected to impact air quality by +${prediction.aqiIncrease} AQI points and generate approximately ${prediction.predictedWaste} metric tonnes of waste, resulting in a risk score of ${prediction.riskScore}/100.`;
  }
};

module.exports = { generateAIStory, generateAIPredictionNarrative };
