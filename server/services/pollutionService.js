/**
 * services/pollutionService.js
 * Pollution data processing and trend analysis service
 */

const Festival = require('../models/Festival');

/**
 * getPollutionTimeline
 * Retrieves or generates timeline data for a city's festival.
 *
 * @param {string} city
 * @param {string} festivalName
 * @returns {Array<object>} Day-by-day timeline (-7 to +7)
 */
const getPollutionTimeline = async (city, festivalName) => {
  // Try to fetch from DB first
  const festival = await Festival.findOne({
    city        : new RegExp(city, 'i'),
    festivalName: new RegExp(festivalName, 'i'),
  }).sort({ startDate: -1 });

  if (festival && festival.timeline && festival.timeline.length > 0) {
    return festival.timeline;
  }

  // Generate synthetic timeline based on known pattern
  return generateSyntheticTimeline(festival?.aqi || 180, festival?.noise || 82, festival?.waste || 320);
};

/**
 * generateSyntheticTimeline
 * Creates a realistic festival pollution curve from Day -7 to Day +7
 *
 * @param {number} peakAQI   - AQI at Day 0
 * @param {number} peakNoise - Noise at Day 0
 * @param {number} peakWaste - Waste at Day 0
 * @returns {Array<object>}
 */
const generateSyntheticTimeline = (peakAQI = 200, peakNoise = 85, peakWaste = 350) => {
  // Curve factors for each day (-7 to +7)
  const curve = [0.30, 0.35, 0.42, 0.55, 0.68, 0.78, 0.88, 1.0, 0.92, 0.82, 0.68, 0.55, 0.44, 0.35, 0.28];
  const days  = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];

  const baseAQI   = Math.round(peakAQI   * 0.30);
  const baseNoise = Math.round(peakNoise  * 0.58);
  const baseWaste = Math.round(peakWaste  * 0.25);

  return days.map((day, i) => {
    const factor = curve[i];
    const aqi    = Math.round(baseAQI   + (peakAQI   - baseAQI)   * factor);
    const noise  = Math.round(baseNoise + (peakNoise  - baseNoise) * factor);
    const waste  = Math.round(baseWaste + (peakWaste  - baseWaste) * factor);
    const carbon = Math.round(aqi * 0.35);
    const recovery = day <= 0
      ? Math.max(10, 100 - Math.round(factor * 60))
      : Math.min(95, Math.round(30 + (7 + day) / 14 * 65));

    return { day, aqi, noise, waste, carbonScore: carbon, recoveryRate: recovery };
  });
};

/**
 * compareCities
 * Compares environmental data between two cities.
 * Aggregates from DB or returns mock comparison.
 *
 * @param {string} city1
 * @param {string} city2
 * @returns {object} Comparison object
 */
const compareCities = async (city1, city2) => {
  const [data1, data2] = await Promise.all([
    getCityMetrics(city1),
    getCityMetrics(city2),
  ]);

  return {
    cities: [city1, city2],
    metrics: {
      aqi      : { [city1]: data1.aqi,       [city2]: data2.aqi       },
      noise    : { [city1]: data1.noise,     [city2]: data2.noise     },
      waste    : { [city1]: data1.waste,     [city2]: data2.waste     },
      carbon   : { [city1]: data1.carbon,    [city2]: data2.carbon    },
      recovery : { [city1]: data1.recovery,  [city2]: data2.recovery  },
    },
    summary: {
      betterAQI     : data1.aqi      < data2.aqi      ? city1 : city2,
      betterNoise   : data1.noise    < data2.noise    ? city1 : city2,
      betterRecovery: data1.recovery > data2.recovery ? city1 : city2,
    },
    fetchedAt: new Date(),
  };
};

/**
 * getCityMetrics
 * Fetches latest metrics for a city from Festival collection or returns defaults.
 *
 * @param {string} city
 * @returns {object}
 */
const getCityMetrics = async (city) => {
  const festival = await Festival.findOne({ city: new RegExp(city, 'i') })
    .sort({ startDate: -1 })
    .select('aqi noise waste carbonFootprint recoveryRate festivalName');

  if (festival) {
    return {
      city,
      festival : festival.festivalName,
      aqi      : festival.aqi,
      noise    : festival.noise,
      waste    : festival.waste,
      carbon   : festival.carbonFootprint || 0,
      recovery : festival.recoveryRate    || 0,
      source   : 'database',
    };
  }

  // Return hardcoded defaults for well-known cities
  return getMockCityData(city);
};

// ─── Mock City Data ───────────────────────────────────────────────────────────
const MOCK_CITY_DATA = {
  kolkata  : { aqi: 178, noise: 82,  waste: 320, carbon: 65, recovery: 71, festival: 'Durga Puja' },
  delhi    : { aqi: 312, noise: 98,  waste: 560, carbon: 92, recovery: 38, festival: 'Diwali'     },
  mumbai   : { aqi: 198, noise: 88,  waste: 430, carbon: 78, recovery: 59, festival: 'Ganesh Chaturthi' },
  bangalore: { aqi: 95,  noise: 70,  waste: 180, carbon: 40, recovery: 82, festival: 'Navratri'   },
  chennai  : { aqi: 145, noise: 76,  waste: 260, carbon: 55, recovery: 68, festival: 'Pongal'     },
  mysuru   : { aqi: 65,  noise: 62,  waste: 120, carbon: 28, recovery: 94, festival: 'Dasara'     },
  pune     : { aqi: 118, noise: 75,  waste: 220, carbon: 48, recovery: 81, festival: 'Ganesh Puja'},
};

const getMockCityData = (city) => {
  const key  = city.toLowerCase().replace(/\s+/g, '');
  const data = MOCK_CITY_DATA[key] || { aqi: 130, noise: 72, waste: 250, carbon: 52, recovery: 65, festival: 'Local Festival' };
  return { city, ...data, source: 'mock' };
};

module.exports = {
  getPollutionTimeline,
  generateSyntheticTimeline,
  compareCities,
  getCityMetrics,
};
