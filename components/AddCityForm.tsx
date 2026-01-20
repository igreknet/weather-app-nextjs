'use client'

import { useState } from 'react'
import { useCitiesStore } from '@/store/useCitiesStore'
import { searchCity, getCurrentWeather } from '@/services/weatherApi'
import styles from './AddCityForm.module.scss'

export default function AddCityForm() {
  const [input, setInput] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const { addCity, cities } = useCitiesStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    setIsSearching(true)

    try {
      // Search for city
      const results = await searchCity(input.trim())
      
      if (results.length === 0) {
        alert('City not found. Please try another name.')
        return
      }

      const result = results[0] // Take first result

      // Check if city already exists
      const exists = cities.some(
        (city) => city.lat === result.lat && city.lon === result.lon
      )

      if (exists) {
        alert('This city is already in your list!')
        setInput('') // Clear input
        return
      }

      // Fetch current weather
      const weather = await getCurrentWeather(result.lat, result.lon)

      // Add city to store
      const newCity = {
        id: `${result.lat}-${result.lon}`,
        name: result.name,
        country: result.country,
        lat: result.lat,
        lon: result.lon,
        weather,
      }

      addCity(newCity)
      setInput('') // Clear input
    } catch (error) {
      console.error('Failed to add city:', error)
      alert('Failed to add city. Please try again.')
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter city name..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={isSearching}
        className={styles.input}
      />
      <button
        type="submit"
        disabled={isSearching || !input.trim()}
        className={styles.button}
      >
        {isSearching ? 'Adding...' : '+ Add City'}
      </button>
    </form>
  )
}