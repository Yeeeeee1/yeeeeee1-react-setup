import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { fetchCurrentIpLocation } from './services/ipLocationService';
import { fetchWeather } from './services/weatherService';

vi.mock('./services/ipLocationService', () => ({
  fetchCurrentIpLocation: vi.fn(),
}));
vi.mock('./services/weatherService', () => ({
  fetchWeather: vi.fn(),
}));

const mockForecast = {
  latitude: 53.9,
  longitude: 27.56,
  utcOffsetSeconds: 10800,
  timezone: 'Europe/Minsk',
  timezoneAbbreviation: 'GMT+3',
  elevation: 231,
  current: {
    time: '2026-12-10T12:00',
    temperature2m: 4.2,
    relativeHumidity2m: 65,
    apparentTemperature: 2.8,
    precipitation: 0.1,
    windSpeed10m: 12.4,
  },
  hourly: {
    time: ['2026-12-10T12:00'],
    temperature2m: [4.2],
    relativeHumidity2m: [65],
    apparentTemperature: [2.8],
    precipitation: [0.1],
    windSpeed10m: [12.4],
  },
};

describe('App', () => {
  beforeEach(() => {
    vi.mocked(fetchCurrentIpLocation).mockResolvedValue({
      city: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
    vi.mocked(fetchWeather).mockResolvedValue(mockForecast);
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows the city resolved from the current IP by default', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(fetchCurrentIpLocation).toHaveBeenCalledOnce();
    expect(fetchWeather).toHaveBeenCalledWith(
      { latitude: 53.9, longitude: 27.56 },
      'metric',
      expect.any(AbortSignal),
    );
  });
});
