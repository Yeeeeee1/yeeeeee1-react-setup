import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SAVED_LOCATIONS_STORAGE_KEY } from './savedLocations';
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
    weatherCode: 2,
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

function renderApp(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  vi.mocked(fetchCurrentIpLocation).mockResolvedValue({
    city: 'Minsk',
    latitude: 53.9,
    longitude: 27.56,
  });
  vi.mocked(fetchWeather).mockResolvedValue(mockForecast);
});

describe('Dashboard route', () => {
  it('renders the starting heading', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows the city resolved from the current IP by default', async () => {
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(fetchCurrentIpLocation).toHaveBeenCalledOnce();
    expect(fetchWeather).toHaveBeenCalledWith(
      { latitude: 53.9, longitude: 27.56 },
      'metric',
      expect.any(AbortSignal),
    );
  });
});

describe('Saved locations route', () => {
  it('saves the current weather and navigates to the saved locations page', async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole('heading', { name: 'Minsk' });
    await user.click(screen.getByRole('button', { name: 'Save current weather' }));
    await user.click(screen.getByRole('link', { name: 'Saved locations (1)' }));

    expect(await screen.findByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('4 °C')).toBeInTheDocument();
  });

  it('opens the saved locations page directly from its URL', () => {
    window.localStorage.setItem(
      SAVED_LOCATIONS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'minsk-id',
          name: 'Minsk',
          latitude: 53.9,
          longitude: 27.56,
          units: 'metric',
          weather: { tempC: 4, code: 2, fetchedAt: 100 },
        },
      ]),
    );

    renderApp('/saved-locations');

    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByText('4 °C')).toBeInTheDocument();
    expect(fetchCurrentIpLocation).not.toHaveBeenCalled();
  });
});
