import { renderHook, act } from '@testing-library/react'
import { useCitiesStore } from '@/store/useCitiesStore'

describe('useCitiesStore', () => {
  beforeEach(() => {
    // Clear localStorage
    localStorage.clear()
    // Reset store
    useCitiesStore.setState({ cities: [] })
  })

  it('adds a city', () => {
    const { result } = renderHook(() => useCitiesStore())

    const newCity = {
      id: '1',
      name: 'Tokyo',
      country: 'JP',
      lat: 35.6762,
      lon: 139.6503,
      weather: null,
    }

    act(() => {
      result.current.addCity(newCity)
    })

    expect(result.current.cities).toHaveLength(1)
    expect(result.current.cities[0]).toEqual(newCity)
  })

  it('removes a city', () => {
    const { result } = renderHook(() => useCitiesStore())

    const city1 = {
      id: '1',
      name: 'Tokyo',
      country: 'JP',
      lat: 35.6762,
      lon: 139.6503,
      weather: null,
    }

    act(() => {
      result.current.addCity(city1)
      result.current.removeCity('1')
    })

    expect(result.current.cities).toHaveLength(0)
  })

  it('updates city weather', () => {
    const { result } = renderHook(() => useCitiesStore())

    const city = {
      id: '1',
      name: 'Tokyo',
      country: 'JP',
      lat: 35.6762,
      lon: 139.6503,
      weather: null,
    }

    const weather = {
      temp: 25,
      feelsLike: 24,
      humidity: 60,
      pressure: 1010,
      description: 'sunny',
      icon: '01d',
      windSpeed: 2.5,
      timestamp: Date.now(),
    }

    act(() => {
      result.current.addCity(city)
      result.current.updateCityWeather('1', weather)
    })

    expect(result.current.cities[0].weather).toEqual(weather)
  })
})