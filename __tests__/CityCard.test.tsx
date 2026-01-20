import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import CityCard from '@/components/CityCard'
import { useCitiesStore } from '@/store/useCitiesStore'
import { getCurrentWeather } from '@/services/weatherApi'

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

jest.mock('@/lib/weatherApi')
jest.mock('@/store/useCitiesStore')

describe('CityCard', () => {
  const mockCity = {
    id: '1',
    name: 'London',
    country: 'GB',
    lat: 51.5074,
    lon: -0.1278,
    weather: {
      temp: 15,
      feelsLike: 13,
      humidity: 72,
      pressure: 1013,
      description: 'cloudy',
      icon: '04d',
      windSpeed: 5.5,
      timestamp: Date.now(),
    },
  }

  const mockRemoveCity = jest.fn()
  const mockUpdateCityWeather = jest.fn()
  const mockPush = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue({ push: mockPush })
    ;(useCitiesStore as unknown as jest.Mock).mockReturnValue({
      removeCity: mockRemoveCity,
      updateCityWeather: mockUpdateCityWeather,
    })
  })

  it('renders city information correctly', () => {
    render(<CityCard city={mockCity} />)

    expect(screen.getByText('London')).toBeInTheDocument()
    expect(screen.getByText('GB')).toBeInTheDocument()
    expect(screen.getByText('15°C')).toBeInTheDocument()
    expect(screen.getByText('cloudy')).toBeInTheDocument()
  })

  it('navigates to detail page on card click', () => {
    render(<CityCard city={mockCity} />)

    const card = screen.getByText('London').closest('div')
    fireEvent.click(card!)

    expect(mockPush).toHaveBeenCalledWith('/city/1')
  })

  it('refreshes weather data when refresh button clicked', async () => {
    const newWeather = { ...mockCity.weather, temp: 18 }
    ;(getCurrentWeather as jest.Mock).mockResolvedValue(newWeather)

    render(<CityCard city={mockCity} />)

    const refreshBtn = screen.getByText('🔄 Refresh')
    fireEvent.click(refreshBtn)

    await waitFor(() => {
      expect(getCurrentWeather).toHaveBeenCalledWith(
        mockCity.lat,
        mockCity.lon
      )
      expect(mockUpdateCityWeather).toHaveBeenCalledWith('1', newWeather)
    })
  })

  it('removes city when delete button clicked with confirmation', () => {
    window.confirm = jest.fn(() => true)
    render(<CityCard city={mockCity} />)

    const deleteBtn = screen.getByLabelText('Delete city')
    fireEvent.click(deleteBtn)

    expect(window.confirm).toHaveBeenCalledWith(
      'Remove London from your list?'
    )
    expect(mockRemoveCity).toHaveBeenCalledWith('1')
  })

  it('does not remove city when confirmation is cancelled', () => {
    window.confirm = jest.fn(() => false)
    render(<CityCard city={mockCity} />)

    const deleteBtn = screen.getByLabelText('Delete city')
    fireEvent.click(deleteBtn)

    expect(mockRemoveCity).not.toHaveBeenCalled()
  })
})
