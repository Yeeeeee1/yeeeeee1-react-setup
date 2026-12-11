import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from './WeatherCard';
import type { WeatherForecast } from './services/weatherService';

function createForecast(): WeatherForecast {
  const times = Array.from(
    { length: 24 },
    (_, hour) => `2026-12-10T${String(hour).padStart(2, '0')}:00`,
  );
  return {
    latitude: 53.9,
    longitude: 27.56,
    utcOffsetSeconds: 10800,
    timezone: 'Europe/Minsk',
    timezoneAbbreviation: 'GMT+3',
    elevation: 231,
    current: {
      time: times[12],
      temperature2m: 4.2,
      relativeHumidity2m: 65,
      apparentTemperature: 2.8,
      precipitation: 0.15,
      windSpeed10m: 12.4,
      weatherCode: 2,
    },
    hourly: {
      time: times,
      temperature2m: times.map((_, hour) => hour + 0.6),
      relativeHumidity2m: times.map(() => 65),
      apparentTemperature: times.map(() => 2.8),
      precipitation: times.map(() => 0.15),
      windSpeed10m: times.map(() => 12.4),
    },
  };
}

describe('WeatherCard', () => {
  it('announces the loading state and renders a decorative spinner', () => {
    const { container } = render(<WeatherCard loading units="metric" />);

    const loadingStatus = screen.getByRole('status');
    expect(within(loadingStatus).getByText('Loading weather...')).toBeInTheDocument();
    expect(container.querySelector('.weather-loading-spinner')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('shows rounded current metrics and a 24-hour timeline', () => {
    render(<WeatherCard forecast={createForecast()} cityName="Minsk" units="metric" />);

    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    const currentConditions = screen.getByRole('region', { name: 'Minsk' });
    expect(within(currentConditions).getByText(/4\s*°C/u)).toBeInTheDocument();
    expect(within(currentConditions).getByText(/3\s*°C/u)).toBeInTheDocument();
    expect(within(currentConditions).getByText('65%')).toBeInTheDocument();
    expect(within(currentConditions).getByText('12.4 km/h')).toBeInTheDocument();
    expect(within(currentConditions).getByText('0.2 mm')).toBeInTheDocument();

    const hourlyList = screen.getByRole('list', { name: 'Hourly weather forecast' });
    expect(within(hourlyList).getAllByRole('listitem')).toHaveLength(24);
    expect(within(hourlyList).getByText(/24\s*°C/u)).toBeInTheDocument();
  });

  it('labels imperial temperature, wind, and precipitation units', () => {
    render(<WeatherCard forecast={createForecast()} units="imperial" />);

    const currentConditions = screen.getByRole('region', { name: 'Current weather' });
    expect(within(currentConditions).getByText(/4\s*°F/u)).toBeInTheDocument();
    expect(within(currentConditions).getByText('12.4 mph')).toBeInTheDocument();
    expect(within(currentConditions).getByText('0.2 in')).toBeInTheDocument();
  });
});
