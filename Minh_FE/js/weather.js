import { request, renderJson, renderAlert } from './api.js';

const btn = document.getElementById('weather-btn');
const results = document.getElementById('weather-results');

const loadWeather = async () => {
  try {
    const data = await request('/WeatherForecast');
    renderJson(results, data);
  } catch (error) {
    renderAlert(results, error.message, 'danger');
  }
};

btn?.addEventListener('click', loadWeather);

