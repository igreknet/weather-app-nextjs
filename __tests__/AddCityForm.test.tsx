import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AddCityForm from '@/components/AddCityForm'
import { useCitiesStore } from '@/store/useCitiesStore'
import { searchCity, getCurrentWeather } from '@/services/weatherApi'

jest.mock('@/lib/weatherApi')
jest.mock('@/store/useCitiesStore')

describe('AddCityForm', () => {
  const mockAddCity = jest.fn()
  const mockCities = []

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useCitiesStore as unknown as jest.Mock).mockReturnValue({
      addCity: mockAddCity,
      cities: mockCities,
    })
  })

  it('renders form with input and button', () => {
    render(<AddCityForm />)

    expect(screen.getByPlaceholderText('Enter city name...')).toBeInTheDocument()
    expect(screen.getByText('+ Add City')).toBeInTheDocument()
  })

  it('adds city successfully', async () => {
    const searchResults = [
      { name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'FR' },
    ]
    const weatherData = {
      temp: 20,
      feelsLike: 19,
      humidity: 65,
      pressure: 1015,
      description: 'clear sky',
      icon: '01d',
      windSpeed: 3.5,
      timestamp: Date.now(),
    }

    ;(searchCity as jest.Mock).mockResolvedValue(searchResults)
    ;(getCurrentWeather as jest.Mock).mockResolvedValue(weatherData)

    render(<AddCityForm />)

    const input = screen.getByPlaceholderText('Enter city name...')
    const button = screen.getByText('+ Add City')

    fireEvent.change(input, { target: { value: 'Paris' } })
    fireEvent.click(button)

    await waitFor(() => {
      expect(searchCity).toHaveBeenCalledWith('Paris')
      expect(getCurrentWeather).toHaveBeenCalledWith(48.8566, 2.3522)
      expect(mockAddCity).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Paris',
          country: 'FR',
          weather: weatherData,
        })
      )
    })
  })

  it('shows alert when city not found', async () => {
    ;(searchCity as jest.Mock).mockResolvedValue([])
    window.alert = jest.fn()

    render(<AddCityForm />)

    const input = screen.getByPlaceholderText('Enter city name...')
    const button = screen.getByText('+ Add City')

    fireEvent.change(input, { target: { value: 'NonexistentCity' } })
    fireEvent.click(button)

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'City not found. Please try another name.'
      )
    })
  })

  it('disables button when input is empty', () => {
    render(<AddCityForm />)

    const button = screen.getByText('+ Add City')
    expect(button).toBeDisabled()
  })
})