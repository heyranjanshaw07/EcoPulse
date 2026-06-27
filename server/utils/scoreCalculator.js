/**
 * utils/scoreCalculator.js
 * Environmental score calculation engine
 * Used by prediction and leaderboard systems
 */

/**
 * BASE REFERENCE VALUES
 * Normal baseline city metrics on a non-festival day
 */
const BASELINE = {
  aqi  : 80,
  noise: 55,
  waste: 100, // metric tonnes/day
};

/**
 * City-specific base AQI values (pre-festival)
 */
const CITY_BASE_AQI = {
  kolkata   : 80,
  delhi     : 150,
  mumbai    : 120,
  bangalore : 60,
  chennai   : 90,
  hyderabad : 85,
  pune      : 75,
  patna     : 140,
  mysuru    : 45,
  jaipur    : 110,
};

/**
 * getBaseAQI
 * Returns city-specific baseline AQI
 *
 * @param {string} city
 * @returns {number}
 */
const getBaseAQI = (city) => {
  const key = city.toLowerCase().replace(/\s+/g, '');
  return CITY_BASE_AQI[key] || 100;
};

/**
 * calculatePrediction
 * Computes predicted environmental impact for a festival.
 *
 * Formula:
 *   AQI    = base × crackerFactor × weatherPenalty × 1.8
 *   Noise  = 15 + crackerFactor × 35 × durationFactor
 *   Waste  = crowdFactor × 80 × durationFactor
 *   Risk   = weighted composite of all three
 *
 * @param {object} params
 * @param {string} params.city
 * @param {number} params.crowdSize
 * @param {number} params.firecrackerLevel  0–10
 * @param {string} params.weather
 * @param {number} params.duration          days
 * @returns {object} Prediction result
 */
const calculatePrediction = ({ city, crowdSize, firecrackerLevel, weather, duration }) => {
  const baseAQI       = getBaseAQI(city);
  const crowdFactor   = crowdSize     / 50000;
  const crackerFactor = firecrackerLevel / 10;
  const durationFactor= duration      / 3;

  // Weather penalty multiplier
  const weatherPenalty = {
    Foggy  : 1.4,
    Humid  : 1.2,
    Clear  : 1.0,
    'Partly Cloudy': 1.05,
    Windy  : 0.85, // wind disperses pollution
    Rainy  : 0.75,
  }[weather] || 1.0;

  // ─── Predicted Values ─────────────────────────────────────────────────
  const predictedAQI   = Math.round(baseAQI   * (1 + crackerFactor * 2) * weatherPenalty);
  const predictedNoise = Math.round(BASELINE.noise + crackerFactor * 40 * durationFactor + crowdFactor * 10);
  const predictedWaste = Math.round(crowdFactor * 80 * durationFactor + BASELINE.waste * 0.5);

  // ─── AQI Increase ─────────────────────────────────────────────────────
  const aqiIncrease   = predictedAQI - baseAQI;
  const noiseIncrease = predictedNoise - BASELINE.noise;

  // ─── Risk Score (0–100) ───────────────────────────────────────────────
  // Weighted: AQI 40%, Noise 30%, Waste 30%
  const aqiComponent   = Math.min(100, (predictedAQI   / 400) * 100) * 0.40;
  const noiseComponent = Math.min(100, (predictedNoise / 110) * 100) * 0.30;
  const wasteComponent = Math.min(100, (predictedWaste / 500) * 100) * 0.30;
  const riskScore      = Math.round(aqiComponent + noiseComponent + wasteComponent);

  // ─── Narrative ────────────────────────────────────────────────────────
  const riskLabel = riskScore >= 70 ? 'High' : riskScore >= 40 ? 'Moderate' : 'Low';

  // ─── Recovery Estimate ────────────────────────────────────────────────
  const estimatedRecoveryDays = Math.round(2 + (riskScore / 20));

  return {
    predictedAQI,
    predictedNoise,
    predictedWaste,
    aqiIncrease,
    noiseIncrease,
    riskScore,
    riskLabel,
    estimatedRecoveryDays,
    carbonEstimate: Math.round(predictedWaste * 0.5 + crowdFactor * 20),
    metadata: {
      baseAQI,
      crowdFactor     : +crowdFactor.toFixed(2),
      crackerFactor   : +crackerFactor.toFixed(2),
      weatherPenalty,
    },
  };
};

/**
 * calculateEcoScore
 * Computes an eco-friendliness score for a city (0–100)
 * Higher = better environment management
 *
 * @param {object} metrics
 * @param {number} metrics.aqi
 * @param {number} metrics.noise
 * @param {number} metrics.recoveryRate
 * @param {number} metrics.pledgeCount
 * @returns {number} Eco score 0–100
 */
const calculateEcoScore = ({ aqi, noise, recoveryRate, pledgeCount = 0 }) => {
  const aqiScore      = Math.max(0, 100 - (aqi / 4));
  const noiseScore    = Math.max(0, 100 - (noise - 40));
  const recoveryScore = recoveryRate;
  const engagementPts = Math.min(10, pledgeCount / 100);

  const score = (aqiScore * 0.35) + (noiseScore * 0.25) + (recoveryScore * 0.35) + (engagementPts * 0.05);
  return Math.round(Math.min(100, Math.max(0, score)));
};

/**
 * calculateRecoveryRate
 * Estimates how well a city recovered after a festival
 *
 * @param {number} peakAQI    - AQI on Day 0
 * @param {number} baseAQI    - AQI on Day -7
 * @param {number} currentAQI - AQI on Day +7
 * @returns {number} Recovery rate percentage
 */
const calculateRecoveryRate = (peakAQI, baseAQI, currentAQI) => {
  if (peakAQI <= baseAQI) return 100;
  const totalIncrease = peakAQI - baseAQI;
  const recovered     = peakAQI - currentAQI;
  return Math.round(Math.max(0, Math.min(100, (recovered / totalIncrease) * 100)));
};

module.exports = {
  calculatePrediction,
  calculateEcoScore,
  calculateRecoveryRate,
  getBaseAQI,
};
