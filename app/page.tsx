'use client'

import { useEffect } from 'react'
import { useCitiesStore } from '@/store/useCitiesStore'
import CityCard from '@/components/CityCard'
import AddCityForm from '@/components/AddCityForm'
import styles from './page.module.scss'
import { getCurrentWeather } from '@/services/weatherApi'

export default function Home() {
  const { cities, loadFromStorage, updateCityWeather } = useCitiesStore()

  // Load cities from localStorage on mount
  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  // Refresh weather for all cities on mount
  useEffect(() => {
    const refreshAllWeather = async () => {
      for (const city of cities) {
        try {
          const weather = await getCurrentWeather(city.lat, city.lon)
          updateCityWeather(city.id, weather)
        } catch (error) {
          console.error(`Failed to refresh weather for ${city.name}:`, error)
        }
      }
    }

    if (cities.length > 0) {
      refreshAllWeather()
    }
  }, []) // Run only on mount

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1>Weather App</h1>
          <p>Track weather in your favorite cities</p>
        </header>

        <AddCityForm />

        {cities.length === 0 ? (
          <div className={styles.empty}>
            <p>No cities added yet. Add your first city to get started!</p>
          </div>
        ) : (
          <div className={styles.cityGrid}>
            {cities.map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}