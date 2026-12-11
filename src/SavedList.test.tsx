import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SavedList } from './SavedList';
import { fetchWeather, type WeatherForecast } from './services/weatherService';
import { savedLocationsReducer, type SavedLocation } from './savedLocations';

vi.mock('./services/weatherService', () => ({
  fetchWeather: vi.fn(),
}));

const initialLocations: SavedLocation[] = [
  {
    id: 'minsk-id',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.56,
    units: 'metric',
    weather: { tempC: 4, code: 2, fetchedAt: 100 },
    status: 'success',
  },
];

const refreshedForecast: WeatherForecast = {
  latitude: 53.9,
  longitude: 27.56,
  utcOffsetSeconds: 10800,
  timezone: 'Europe/Minsk',
  timezoneAbbreviation: 'GMT+3',
  elevation: 231,
  current: {
    time: '2026-12-10T12:00',
    temperature2m: 7,
    relativeHumidity2m: 60,
    apparentTemperature: 6,
    precipitation: 0,
    windSpeed10m: 10,
    weatherCode: 1,
  },
  hourly: {
    time: ['2026-12-10T12:00'],
    temperature2m: [7],
    relativeHumidity2m: [60],
    apparentTemperature: [6],
    precipitation: [0],
    windSpeed10m: [10],
  },
};

function SavedListHarness({ locations = initialLocations }: { locations?: SavedLocation[] }) {
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, locations);
  return <SavedList locations={savedLocations} dispatch={dispatch} />;
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('SavedList empty state and removal', () => {
  it('shows an empty state when no locations are saved', () => {
    render(<SavedListHarness locations={[]} />);

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('removes a location when its remove button is pressed', async () => {
    const user = userEvent.setup();
    render(<SavedListHarness />);

    await user.click(screen.getByRole('button', { name: 'Remove Minsk' }));

    expect(screen.queryByRole('heading', { name: 'Minsk' })).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});

describe('SavedList refresh behavior', () => {
  it('updates cached weather after a successful refresh', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchWeather).mockResolvedValue(refreshedForecast);
    render(<SavedListHarness />);

    await user.click(screen.getByRole('button', { name: 'Refresh weather for Minsk' }));

    expect(await screen.findByText('7 °C')).toBeInTheDocument();
    expect(fetchWeather).toHaveBeenCalledWith(
      { latitude: 53.9, longitude: 27.56 },
      'metric',
      expect.any(AbortSignal),
    );
  });

  it('keeps cached weather visible when refresh fails', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchWeather).mockRejectedValue(new Error('Network unavailable'));
    render(<SavedListHarness />);

    await user.click(screen.getByRole('button', { name: 'Refresh weather for Minsk' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable');
    expect(screen.getByText('4 °C')).toBeInTheDocument();
  });
});

describe('SavedList refresh cancellation', () => {
  it('disables refresh while loading and aborts when the location is removed', async () => {
    const user = userEvent.setup();
    let requestSignal: AbortSignal | undefined;
    vi.mocked(fetchWeather).mockImplementation((_coordinates, _units, signal) => {
      requestSignal = signal;
      return new Promise<WeatherForecast>(() => {});
    });
    render(<SavedListHarness />);

    await user.click(screen.getByRole('button', { name: 'Refresh weather for Minsk' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Refresh weather for Minsk' })).toBeDisabled();
    });
    expect(screen.getByRole('status')).toHaveTextContent('Updating weather for Minsk...');

    await user.click(screen.getByRole('button', { name: 'Remove Minsk' }));

    expect(requestSignal?.aborted).toBe(true);
  });
});
