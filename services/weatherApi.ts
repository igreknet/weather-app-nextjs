import { ForecastResponse, GeocodingResult, HourlyForecast, WeatherData } from '@/types/models'

const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org/data/2.5'


// Search for cities by name
export async function searchCity(cityName: string): Promise<GeocodingResult[]> {
  if (!API_KEY) {
    throw new Error('Weather API key is not configured')
  }

  const response = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
      cityName
    )}&limit=5&appid=${API_KEY}`
  )

  if (!response.ok) {
    throw new Error('Failed to search city')
  }

  return response.json()
}

// Get current weather for a city
export async function getCurrentWeather(
  lat: number,
  lon: number
): Promise<WeatherData> {
  if (!API_KEY) {
    throw new Error('Weather API key is not configured')
  }

  const response = await fetch(
    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch weather data')
  }

  const data = await response.json()

  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    windSpeed: data.wind.speed,
    timestamp: Date.now(),
  }
}

// Get hourly forecast for current day (for detail page graph)
export async function getHourlyForecast(
  lat: number,
  lon: number
): Promise<HourlyForecast[]> {
  if (!API_KEY) {
    throw new Error('Weather API key is not configured')
  }

  const response = await fetch(
    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch forecast data')
  }

  const data: ForecastResponse = await response.json()

  // Get next 24 hours (8 data points, 3-hour intervals)
  return data.list.slice(0, 8).map((item) => ({
    dt: item.dt * 1000, // Convert to milliseconds
    temp: Math.round(item.main.temp),
    description: item.weather[0].description,
    icon: item.weather[0].icon,
  }))
}

// Helper to get weather icon URL
export function getWeatherIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`
}