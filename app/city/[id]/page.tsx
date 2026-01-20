'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useCitiesStore } from '@/store/useCitiesStore'
import { getHourlyForecast, getWeatherIconUrl } from '@/services/weatherApi'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import styles from './page.module.scss'
import Image from 'next/image'
import { HourlyForecast } from '@/types/models'

export default function CityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const cityId = params.id as string
  
  const { cities } = useCitiesStore()
  const city = cities.find((c) => c.id === cityId)
  
  const [forecast, setForecast] = useState<HourlyForecast[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!city) return

    const loadForecast = async () => {
      try {
        const data = await getHourlyForecast(city.lat, city.lon)
        setForecast(data)
      } catch (error) {
        console.error('Failed to load forecast:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadForecast()
  }, [city])

  if (!city) {
    return (
      <div className={styles.container}>
        <p>City not found</p>
        <button onClick={() => router.push('/')}>← Back to home</button>
      </div>
    )
  }

  const chartData = forecast.map((item) => ({
    time: new Date(item.dt).toLocaleTimeString('en-US', { 
      hour: 'numeric',
      hour12: true 
    }),
    temperature: item.temp,
  }))

  return (
    <div className={styles.container}>
      <button className={styles.backBtn} onClick={() => router.push('/')}>
        ← Back
      </button>

      <div className={styles.header}>
        <h1>{city.name}, {city.country}</h1>
      </div>

      {city.weather && (
        <div className={styles.currentWeather}>
          <div className={styles.mainInfo}>
            <Image
              src={getWeatherIconUrl(city.weather.icon)}
              alt={city.weather.description}
              width={120}
              height={120}
            />
            <div className={styles.temperature}>
              {city.weather.temp}°C
            </div>
          </div>
          
          <p className={styles.description}>{city.weather.description}</p>

          <div className={styles.detailsGrid}>
            <div className={styles.detailCard}>
              <span className={styles.label}>Feels Like</span>
              <span className={styles.value}>{city.weather.feelsLike}°C</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.label}>Humidity</span>
              <span className={styles.value}>{city.weather.humidity}%</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.label}>Pressure</span>
              <span className={styles.value}>{city.weather.pressure} hPa</span>
            </div>
            <div className={styles.detailCard}>
              <span className={styles.label}>Wind Speed</span>
              <span className={styles.value}>{city.weather.windSpeed} m/s</span>
            </div>
          </div>
        </div>
      )}

      <div className={styles.forecastSection}>
        <h2>24-Hour Temperature Forecast</h2>
        
        {isLoading ? (
          <p>Loading forecast...</p>
        ) : forecast.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                label={{ value: '°C', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="temperature" 
                stroke="#8884d8" 
                strokeWidth={2}
                dot={{ fill: '#8884d8', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p>Forecast data unavailable</p>
        )}
      </div>
    </div>
  )
}