import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather } from './weatherService';

const minskCoordinates = { latitude: 53.9002, longitude: 27.5665 };

function createWeatherResponse() {
  return {
    latitude: minskCoordinates.latitude,
    longitude: minskCoordinates.longitude,
    utc_offset_seconds: 10800,
    timezone: 'Europe/Minsk',
    timezone_abbreviation: 'GMT+3',
    elevation: 231,
    current: {
      time: '2026-12-10T12:00',
      temperature_2m: 4.2,
      relative_humidity_2m: 65,
      apparent_temperature: 2.8,
      precipitation: 0.1,
      wind_speed_10m: 12.4,
      weather_code: 2,
    },
    hourly: {
      time: ['2026-12-10T12:00'],
      temperature_2m: [4.2],
      relative_humidity_2m: [65],
      apparent_temperature: [2.8],
      precipitation: [0.1],
      wind_speed_10m: [12.4],
    },
  };
}

function mockWeatherResponse() {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(createWeatherResponse()), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('weather response mapping', () => {
  it('fetches current and hourly weather metrics', async () => {
    mockWeatherResponse();

    const forecast = await fetchWeather(minskCoordinates);

    expect(forecast.current).toEqual({
      time: '2026-12-10T12:00',
      temperature2m: 4.2,
      relativeHumidity2m: 65,
      apparentTemperature: 2.8,
      precipitation: 0.1,
      windSpeed10m: 12.4,
      weatherCode: 2,
    });
    expect(forecast.hourly.temperature2m).toEqual([4.2]);
    expect(forecast.hourly.relativeHumidity2m).toEqual([65]);
  });

  it('rejects an incomplete weather response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ hourly: {} }), { status: 200 }),
    );

    await expect(fetchWeather(minskCoordinates)).rejects.toThrow(
      'Weather API returned incomplete weather data',
    );
  });
});

describe('weather request options', () => {
  it('uses imperial units, requests 24 hours, and passes the abort signal', async () => {
    const controller = new AbortController();
    mockWeatherResponse();

    await fetchWeather(minskCoordinates, 'imperial', controller.signal);

    const [request, options] = vi.mocked(fetch).mock.calls[0];
    const requestUrl = new URL(String(request));
    expect(requestUrl.searchParams.get('forecast_hours')).toBe('24');
    expect(requestUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(requestUrl.searchParams.get('wind_speed_unit')).toBe('mph');
    expect(requestUrl.searchParams.get('precipitation_unit')).toBe('inch');
    expect(requestUrl.searchParams.get('current')).toContain('weather_code');
    expect(options?.signal).toBe(controller.signal);
  });

  it('throws a readable error for failed requests', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));

    await expect(fetchWeather(minskCoordinates)).rejects.toThrow(
      'Weather request failed with status 503',
    );
  });
});
