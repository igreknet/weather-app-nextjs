import { CitiesStore } from '@/types/models'
import { create } from 'zustand'



export const useCitiesStore = create<CitiesStore>((set, get) => ({
  cities: [],
  isLoading: false,
  error: null,

  addCity: (city) => {
    set((state) => {
      const newCities = [...state.cities, city]
      // Save to localStorage after updating
      setTimeout(() => get().saveToStorage(), 0)
      return { cities: newCities }
    })
  },

  removeCity: (id) => {
    set((state) => {
      const newCities = state.cities.filter((city) => city.id !== id)
      setTimeout(() => get().saveToStorage(), 0)
      return { cities: newCities }
    })
  },

  updateCityWeather: (id, weather) => {
    set((state) => {
      const newCities = state.cities.map((city) =>
        city.id === id ? { ...city, weather } : city
      )
      setTimeout(() => get().saveToStorage(), 0)
      return { cities: newCities }
    })
  },

  setCities: (cities) => set({ cities }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),

  loadFromStorage: () => {
    if (typeof window === 'undefined') return
    
    try {
      const stored = localStorage.getItem('weather-cities')
      if (stored) {
        const cities = JSON.parse(stored)
        set({ cities })
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error)
    }
  },

  saveToStorage: () => {
    if (typeof window === 'undefined') return
    
    try {
      const { cities } = get()
      localStorage.setItem('weather-cities', JSON.stringify(cities))
    } catch (error) {
      console.error('Failed to save to localStorage:', error)
    }
  },
}))