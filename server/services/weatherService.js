/**
 * services/weatherService.js
 * OpenWeather API integration for weather and air quality data
 */

const axios = require('axios');

const BASE_URL   = process.env.OPENWEATHER_BASE_URL  || 'https://api.openweathermap.org/data/2.5';
const API_KEY    = process.env.OPENWEATHER_API_KEY;
const AQ_KEY     = process.env.AIR_QUALITY_API_KEY || process.env.OPENWEATHER_API_KEY;

/**
 * getWeatherByCity
 * Fetches current weather conditions for a city.
 *
 * @param {string} city
 * @param {string} country  ISO 3166 country code (default: IN)
 * @returns {object} Simplified weather data
 */
const getWeatherByCity = async (city, country = 'IN') => {
  if (!API_KEY) {
    // Return mock data if API key not configured
    return getMockWeather(city);
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q    : `${city},${country}`,
        appid: API_KEY,
        units: 'metric',
      },
      timeout: 8000,
    });

    const data = response.data;

    return {
      city        : data.name,
      country     : data.sys.country,
      temperature : data.main.temp,
      feelsLike   : data.main.feels_like,
      humidity    : data.main.humidity,
      pressure    : data.main.pressure,
      description : data.weather[0].description,
      condition   : data.weather[0].main,
      windSpeed   : data.wind.speed,
      windDeg     : data.wind.deg,
      visibility  : data.visibility / 1000, // Convert to km
      clouds      : data.clouds.all,
      coordinates : {
        lat: data.coord.lat,
        lon: data.coord.lon,
      },
      sunrise    : new Date(data.sys.sunrise * 1000),
      sunset     : new Date(data.sys.sunset  * 1000),
      fetchedAt  : new Date(),
      source     : 'openweather',
    };

  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(`City not found: ${city}`);
    }
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenWeather API key');
    }
    console.warn('[Weather Service] API error, using mock data:', error.message);
    return getMockWeather(city);
  }
};

/**
 * getAirPollution
 * Fetches air pollution data (AQI + individual pollutants) by coordinates.
 *
 * @param {number} lat
 * @param {number} lon
 * @returns {object} Air quality data
 */
const getAirPollution = async (lat, lon) => {
  if (!AQ_KEY) return getMockAirQuality();

  try {
    const response = await axios.get('http://api.openweathermap.org/data/2.5/air_pollution', {
      params: { lat, lon, appid: AQ_KEY },
      timeout: 8000,
    });

    const data        = response.data.list[0];
    const components  = data.components;

    // OpenWeather AQI: 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
    const aqiMap = { 1: 30, 2: 75, 3: 150, 4: 250, 5: 350 };
    const aqi    = aqiMap[data.main.aqi] || 100;

    return {
      aqi,
      aqiLevel  : data.main.aqi,
      pollutants: {
        co   : components.co,   // μg/m³
        no   : components.no,
        no2  : components.no2,
        o3   : components.o3,
        so2  : components.so2,
        pm25 : components.pm2_5,
        pm10 : components.pm10,
        nh3  : components.nh3,
      },
      fetchedAt: new Date(),
      source   : 'openweather',
    };

  } catch (error) {
    console.warn('[Weather Service] Air pollution API error:', error.message);
    return getMockAirQuality();
  }
};

/**
 * getWeatherAndAirQuality
 * Convenience function that fetches both weather and air quality for a city.
 *
 * @param {string} city
 * @returns {object} Combined weather and air quality data
 */
const getWeatherAndAirQuality = async (city) => {
  const weather = await getWeatherByCity(city);

  let airQuality = null;
  if (weather.coordinates) {
    airQuality = await getAirPollution(
      weather.coordinates.lat,
      weather.coordinates.lon
    );
  }

  return { weather, airQuality };
};

// ─── Mock Data (when API key not available) ───────────────────────────────────

const getMockWeather = (city) => ({
  city,
  country    : 'IN',
  temperature: 28,
  humidity   : 65,
  description: 'partly cloudy',
  condition  : 'Clouds',
  windSpeed  : 3.5,
  coordinates: { lat: 22.5726, lon: 88.3639 },
  fetchedAt  : new Date(),
  source     : 'mock',
});

const getMockAirQuality = () => ({
  aqi       : 120,
  aqiLevel  : 3,
  pollutants: { co: 250, no2: 15, pm25: 45, pm10: 80 },
  fetchedAt : new Date(),
  source    : 'mock',
});

module.exports = {
  getWeatherByCity,
  getAirPollution,
  getWeatherAndAirQuality,
};
