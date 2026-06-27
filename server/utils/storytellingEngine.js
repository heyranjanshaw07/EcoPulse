/**
 * utils/storytellingEngine.js
 * Rule-based environmental storytelling engine (fallback when AI is unavailable)
 * Converts raw metrics into human-readable impact narratives
 */

/**
 * AQI_CATEGORIES
 * Standard AQI breakpoints with health messages
 */
const AQI_CATEGORIES = [
  { max: 50,  label: 'Good',        color: 'green',  emoji: '🟢' },
  { max: 100, label: 'Satisfactory',color: 'lime',   emoji: '🟡' },
  { max: 200, label: 'Moderate',    color: 'yellow', emoji: '🟠' },
  { max: 300, label: 'Poor',        color: 'orange', emoji: '🔴' },
  { max: 400, label: 'Very Poor',   color: 'red',    emoji: '🟣' },
  { max: 500, label: 'Hazardous',   color: 'maroon', emoji: '⚫' },
];

/**
 * getAQICategory
 * @param {number} aqi
 * @returns {object}
 */
const getAQICategory = (aqi) => {
  return AQI_CATEGORIES.find(c => aqi <= c.max) || AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
};

/**
 * getNoiseAnalogy
 * Maps dB levels to relatable real-world sound analogies
 *
 * @param {number} db
 * @returns {string}
 */
const getNoiseAnalogy = (db) => {
  if (db < 40)  return 'as quiet as a library';
  if (db < 55)  return 'similar to normal conversation';
  if (db < 65)  return 'comparable to a busy office';
  if (db < 75)  return 'like heavy city traffic';
  if (db < 85)  return 'equivalent to a lawnmower in your garden';
  if (db < 95)  return 'as loud as a lawnmower running in your living room — unsafe for prolonged exposure';
  if (db < 105) return 'like standing next to a running chainsaw';
  if (db < 120) return 'equivalent to standing near a rock concert speaker';
  return 'exceeding jet engine levels — immediate hearing damage risk';
};

/**
 * getWasteComparison
 * Converts waste tonnes into relatable analogies
 *
 * @param {number} tonnes
 * @returns {string}
 */
const getWasteComparison = (tonnes) => {
  const dumpsters    = Math.round(tonnes / 8);
  const elephants    = Math.round(tonnes / 5);
  const doubleDeckers= Math.round(tonnes / 12);

  if (tonnes < 50)   return `${tonnes} tonnes — manageable for standard municipal collection`;
  if (tonnes < 150)  return `${tonnes} tonnes — enough to fill ${dumpsters} community dumpsters`;
  if (tonnes < 300)  return `${tonnes} tonnes — equivalent to the weight of ${elephants} adult elephants`;
  if (tonnes < 500)  return `${tonnes} tonnes — could fill ${doubleDeckers} double-decker buses end to end`;
  return `${tonnes} tonnes — a waste mountain that would take the city over a week to clear`;
};

/**
 * generateStories
 * Produces an array of story cards from environmental metrics.
 * Each card has: title, body, severity, icon, type
 *
 * @param {object} metrics
 * @param {number} metrics.aqi
 * @param {number} metrics.noise
 * @param {number} metrics.waste
 * @param {number} metrics.recovery
 * @param {string} metrics.city
 * @param {string} metrics.festival
 * @returns {Array<object>} Story cards
 */
const generateStories = ({ aqi, noise, waste, recovery = 100, city = 'the city', festival = 'the festival' }) => {
  const stories = [];
  const aqiCat  = getAQICategory(aqi);

  // ─── AQI Story ────────────────────────────────────────────────────────
  if (aqi > 300) {
    stories.push({
      type    : 'aqi',
      severity: 'critical',
      icon    : '💀',
      title   : `${aqiCat.emoji} Hazardous Air in ${city}`,
      body    : `Air quality has reached ${aqi} AQI — classified as "${aqiCat.label}". Breathing this air is like smoking over 20 cigarettes an hour. Children, elderly, and anyone with asthma or heart disease must remain indoors. Authorities should consider restricting outdoor gatherings.`,
      action  : 'Stay indoors. Wear N99 masks if venturing out.',
    });
  } else if (aqi > 200) {
    stories.push({
      type    : 'aqi',
      severity: 'high',
      icon    : '😷',
      title   : `${aqiCat.emoji} Poor Air Quality During ${festival}`,
      body    : `AQI reached ${aqi} — breathing conditions may become harmful after prolonged outdoor exposure. Sensitive groups including children and the elderly should limit time outside. N95 masks are strongly recommended across ${city}.`,
      action  : 'Limit outdoor time. Wear N95 masks.',
    });
  } else if (aqi > 100) {
    stories.push({
      type    : 'aqi',
      severity: 'medium',
      icon    : '🟠',
      title   : `${aqiCat.emoji} Moderate Air Quality`,
      body    : `AQI is at ${aqi} — the air is moderately polluted during ${festival}. People with respiratory issues may experience discomfort. Consider reducing outdoor exercise intensity.`,
      action  : 'Sensitive groups should reduce outdoor exertion.',
    });
  } else {
    stories.push({
      type    : 'aqi',
      severity: 'low',
      icon    : '🌱',
      title   : `🟢 Good Air Quality — ${festival} Celebrated Responsibly`,
      body    : `Air quality remains at a healthy ${aqi} AQI in ${city} despite the festival. A testament to responsible celebration — eco-friendly alternatives and limited firecrackers are making a real difference.`,
      action  : 'Great conditions — enjoy the celebrations safely!',
    });
  }

  // ─── Noise Story ──────────────────────────────────────────────────────
  const noiseAnalogy = getNoiseAnalogy(noise);
  if (noise > 85) {
    stories.push({
      type    : 'noise',
      severity: 'critical',
      icon    : '🔊',
      title   : `Dangerous Noise Levels: ${noise} dB`,
      body    : `Noise levels during ${festival} have reached ${noise} dB — ${noiseAnalogy}. The safe threshold for continuous exposure is 85 dB. Infants, senior citizens, and pets are particularly at risk. Hearing protection is mandatory for event workers.`,
      action  : 'Wear hearing protection. Keep infants and pets indoors.',
    });
  } else if (noise > 65) {
    stories.push({
      type    : 'noise',
      severity: 'medium',
      icon    : '🔉',
      title   : `Elevated Noise: ${noise} dB`,
      body    : `Ambient noise is currently ${noiseAnalogy}. Sleep patterns of residents near celebration zones are likely disrupted. Schools and hospitals in the area should consider temporary soundproofing measures.`,
      action  : 'Use earplugs near event zones. Close windows to reduce indoor noise.',
    });
  }

  // ─── Waste Story ──────────────────────────────────────────────────────
  const wasteAnalogy = getWasteComparison(waste);
  if (waste > 350) {
    stories.push({
      type    : 'waste',
      severity: 'critical',
      icon    : '🗑️',
      title   : `Waste Surge: ${waste} Metric Tonnes`,
      body    : `${festival} has generated ${wasteAnalogy}. Municipal waste infrastructure is strained. Illegal dumping hotspots are increasing. Emergency waste collection teams must be deployed immediately to prevent disease outbreaks.`,
      action  : 'Report illegal dumping. Use designated waste bins.',
    });
  } else if (waste > 150) {
    stories.push({
      type    : 'waste',
      severity: 'medium',
      icon    : '♻️',
      title   : `Increased Waste Generation`,
      body    : `Waste generation during ${festival} stands at ${wasteAnalogy}. This is ${Math.round((waste / 100) * 100)}% above the city's daily baseline. Biodegradable idol materials and colour-coded bins can help reduce this figure significantly next year.`,
      action  : 'Segregate waste. Use eco-friendly decorations.',
    });
  }

  // ─── Recovery Story ───────────────────────────────────────────────────
  if (recovery !== undefined) {
    if (recovery < 40) {
      stories.push({
        type    : 'recovery',
        severity: 'critical',
        icon    : '⚠️',
        title   : `Critical: ${city} Struggling to Recover`,
        body    : `Environmental recovery rate stands at just ${recovery}%. The city's air, land, and sound environments remain heavily polluted even days after ${festival}. Bio-enzyme waste treatment, mobile air purifiers, and noise barriers are urgently needed in affected zones.`,
        action  : 'Demand emergency environmental response from local authorities.',
      });
    } else if (recovery < 70) {
      stories.push({
        type    : 'recovery',
        severity: 'medium',
        icon    : '🔄',
        title   : `Slow Recovery: ${recovery}%`,
        body    : `${city} is recovering at ${recovery}% from the ${festival} environmental impact. At this rate, conditions will return to normal in approximately ${Math.round(7 * (100 / recovery))} days. Increasing waste collection frequency will accelerate recovery.`,
        action  : 'Support volunteer cleanup drives in your area.',
      });
    } else {
      stories.push({
        type    : 'recovery',
        severity: 'low',
        icon    : '🌿',
        title   : `Excellent Recovery: ${recovery}%`,
        body    : `${city} is demonstrating exceptional environmental resilience with a ${recovery}% recovery rate after ${festival}. The combination of citizen awareness, eco-friendly celebrations, and swift municipal response is paying off.`,
        action  : 'Keep it up! Share your eco-practices with neighbours.',
      });
    }
  }

  return stories;
};

/**
 * generateSummary
 * Produces a single paragraph summary from all metrics.
 *
 * @param {object} metrics
 * @returns {string}
 */
const generateSummary = ({ aqi, noise, waste, recovery, city, festival }) => {
  const aqiCat = getAQICategory(aqi);
  const riskLevel = aqi > 200 || noise > 85 || waste > 350 ? 'HIGH RISK'
    : aqi > 100 || noise > 65 || waste > 150 ? 'MODERATE RISK'
    : 'LOW RISK';

  return `During ${festival || 'the festival'} in ${city || 'this city'}, environmental monitoring recorded an AQI of ${aqi} (${aqiCat.label}), noise levels reaching ${noise} dB, and ${waste} metric tonnes of waste generated. The overall environmental risk is classified as ${riskLevel}. Recovery rate stands at ${recovery ?? 'N/A'}%.`;
};

module.exports = { generateStories, generateSummary, getAQICategory, getNoiseAnalogy, getWasteComparison };
