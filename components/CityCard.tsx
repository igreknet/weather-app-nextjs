'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCitiesStore } from '@/store/useCitiesStore'
import { getCurrentWeather, getWeatherIconUrl } from '@/services/weatherApi'
import styles from './CityCard.module.scss'
import Image from 'next/image'
import { CityCardProps } from '@/types/models'



export default function CityCard({ city }: CityCardProps) {
  const router = useRouter()
  const { removeCity, updateCityWeather } = useCitiesStore()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleCardClick = () => {
    router.push(`/city/${city.id}`)
  }

  const handleRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card click
    setIsRefreshing(true)

    try {
      const weather = await getCurrentWeather(city.lat, city.lon)
      updateCityWeather(city.id, weather)
    } catch (error) {
      console.error('Failed to refresh weather:', error)
      alert('Failed to refresh weather data')
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card click
    if (confirm(`Remove ${city.name} from your list?`)) {
      removeCity(city.id)
    }
  }

  return (
    <div className={styles.card} onClick={handleCardClick}>
      <button
        className={styles.deleteBtn}
        onClick={handleDelete}
        aria-label="Delete city"
      >
        ×
      </button>

      <div className={styles.cityName}>
        <h2>{city.name}</h2>
        <span>{city.country}</span>
      </div>

      {city.weather ? (
        <>
          <div className={styles.weatherMain}>
            <Image
              src={getWeatherIconUrl(city.weather.icon)}
              alt={city.weather.description}
              width={80}
              height={80}
            />
            <div className={styles.temp}>{city.weather.temp}°C</div>
          </div>

          <div className={styles.description}>
            {city.weather.description}
          </div>

          <div className={styles.details}>
            <div className={styles.detailItem}>
              <span>Feels like</span>
              <strong>{city.weather.feelsLike}°C</strong>
            </div>
            <div className={styles.detailItem}>
              <span>Humidity</span>
              <strong>{city.weather.humidity}%</strong>
            </div>
            <div className={styles.detailItem}>
              <span>Wind</span>
              <strong>{city.weather.windSpeed} m/s</strong>
            </div>
          </div>

          <button
            className={styles.refreshBtn}
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing...' : '🔄 Refresh'}
          </button>
        </>
      ) : (
        <div className={styles.loading}>Loading weather...</div>
      )}
    </div>
  )
}