/**
 * services/geolocationService.js
 * Geolocation and coordinate utilities
 */

const axios = require('axios');

/**
 * geocodeCity
 * Converts a city name to lat/lon coordinates using OpenWeather Geocoding API.
 *
 * @param {string} city
 * @param {string} country ISO 3166 code
 * @returns {object} { lat, lon, displayName }
 */
const geocodeCity = async (city, country = 'IN') => {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return getMockCoordinates(city);
  }

  try {
    const response = await axios.get('http://api.openweathermap.org/geo/1.0/direct', {
      params  : { q: `${city},${country}`, limit: 1, appid: apiKey },
      timeout : 6000,
    });

    if (response.data.length === 0) {
      return getMockCoordinates(city);
    }

    const location = response.data[0];
    return {
      lat        : location.lat,
      lon        : location.lon,
      displayName: location.name,
      state      : location.state,
      country    : location.country,
      source     : 'openweather',
    };

  } catch (error) {
    console.warn('[Geo Service] Geocode error:', error.message);
    return getMockCoordinates(city);
  }
};

/**
 * reverseGeocode
 * Converts lat/lon coordinates to a human-readable address.
 *
 * @param {number} lat
 * @param {number} lon
 * @returns {object}
 */
const reverseGeocode = async (lat, lon) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) return { displayName: 'Unknown Location', city: 'Unknown' };

  try {
    const response = await axios.get('http://api.openweathermap.org/geo/1.0/reverse', {
      params  : { lat, lon, limit: 1, appid: apiKey },
      timeout : 6000,
    });

    if (response.data.length === 0) return { displayName: 'Unknown Location', city: 'Unknown' };

    const loc = response.data[0];
    return {
      displayName: `${loc.name}, ${loc.state || ''}, ${loc.country}`.replace(', ,', ','),
      city       : loc.name,
      state      : loc.state,
      country    : loc.country,
    };
  } catch {
    return { displayName: 'Unknown Location', city: 'Unknown' };
  }
};

/**
 * calculateDistance
 * Haversine formula to compute distance between two coordinates (km)
 *
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} Distance in km
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R    = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
};

// ─── Known Indian City Coordinates ───────────────────────────────────────────
const CITY_COORDS = {
  kolkata  : { lat: 22.5726,  lon: 88.3639,  displayName: 'Kolkata, West Bengal'  },
  delhi    : { lat: 28.6139,  lon: 77.2090,  displayName: 'New Delhi, Delhi'      },
  mumbai   : { lat: 19.0760,  lon: 72.8777,  displayName: 'Mumbai, Maharashtra'   },
  bangalore: { lat: 12.9716,  lon: 77.5946,  displayName: 'Bangalore, Karnataka'  },
  chennai  : { lat: 13.0827,  lon: 80.2707,  displayName: 'Chennai, Tamil Nadu'   },
  hyderabad: { lat: 17.3850,  lon: 78.4867,  displayName: 'Hyderabad, Telangana'  },
  pune     : { lat: 18.5204,  lon: 73.8567,  displayName: 'Pune, Maharashtra'     },
  mysuru   : { lat: 12.2958,  lon: 76.6394,  displayName: 'Mysuru, Karnataka'     },
  patna    : { lat: 25.5941,  lon: 85.1376,  displayName: 'Patna, Bihar'          },
  jaipur   : { lat: 26.9124,  lon: 75.7873,  displayName: 'Jaipur, Rajasthan'     },
};

const getMockCoordinates = (city) => {
  const key  = city.toLowerCase().replace(/\s+/g, '');
  return CITY_COORDS[key] || { lat: 20.5937, lon: 78.9629, displayName: city, source: 'mock' };
};

module.exports = { geocodeCity, reverseGeocode, calculateDistance, getMockCoordinates };
