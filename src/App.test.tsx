import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HashRouter, MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

function renderHashApp(initialHash: string) {
  window.location.hash = initialHash;
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  );
}

function persistMinsk() {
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
}

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
  vi.mocked(fetchCurrentIpLocation).mockResolvedValue({
    city: 'Minsk',
    latitude: 53.9,
    longitude: 27.56,
  });
  vi.mocked(fetchWeather).mockResolvedValue(mockForecast);
});

afterEach(() => {
  vi.restoreAllMocks();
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

  it('catches the test error and recovers when the user retries', async () => {
    const user = userEvent.setup();
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Error message:\s*Test error triggered from dashboard/u,
    );
    expect(logError).toHaveBeenCalledWith(
      'ErrorBoundary caught an error',
      expect.objectContaining({ message: 'Test error triggered from dashboard' }),
      expect.any(Object),
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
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
    persistMinsk();
    renderApp('/saved-locations');

    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByText('4 °C')).toBeInTheDocument();
    expect(fetchCurrentIpLocation).not.toHaveBeenCalled();
  });

  it('opens the saved locations page from a hash URL', () => {
    persistMinsk();
    renderHashApp('#/saved-locations');

    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByText('4 °C')).toBeInTheDocument();
    expect(fetchCurrentIpLocation).not.toHaveBeenCalled();
  });
});
