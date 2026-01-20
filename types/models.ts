
export interface GeocodingResult {
  name: string
  lat: number
  lon: number
  country: string
  state?: string
}

export interface HourlyForecast {
  dt: number
  temp: number
  description: string
  icon: string
}

 export interface ForecastListItem {
  dt: number
  main: {
    temp: number
  }
  weather: Array<{
    description: string
    icon: string
  }>
}

export interface ForecastResponse {
  list: ForecastListItem[]
}

export interface CityCardProps {
  city: City
}

export interface WeatherData {
  temp: number
  feelsLike: number
  humidity: number
  pressure: number
  description: string
  icon: string
  windSpeed: number
  timestamp: number
}

export interface City {
  id: string
  name: string
  country: string
  lat: number
  lon: number
  weather: WeatherData | null
}

export interface CitiesStore {
  cities: City[]
  isLoading: boolean
  error: string | null
  
  // Actions
  addCity: (city: City) => void
  removeCity: (id: string) => void
  updateCityWeather: (id: string, weather: WeatherData) => void
  setCities: (cities: City[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  
  // LocalStorage sync
  loadFromStorage: () => void
  saveToStorage: () => void
}