import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchCityCoordinates } from './geocodingService';

function mockGeoResponse(body: string) {
  vi.stubEnv('VITE_OPENWEATHER_API_KEY', 'test-key');
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }),
  );
}

describe('searchCityCoordinates', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('maps a city name to coordinates', async () => {
    mockGeoResponse(
      JSON.stringify([
        {
          name: 'Minsk',
          lat: 53.9002,
          lon: 27.5665,
          country: 'BY',
          state: 'Minsk',
        },
      ]),
    );

    const locations = await searchCityCoordinates('Minsk');

    expect(locations).toEqual([
      {
        name: 'Minsk',
        latitude: 53.9002,
        longitude: 27.5665,
        country: 'BY',
        state: 'Minsk',
      },
    ]);
  });

  it('uses the city query and limit in the request', async () => {
    mockGeoResponse('[]');

    await searchCityCoordinates('Berlin', 3);

    const requestUrl = String(vi.mocked(fetch).mock.calls[0][0]);
    expect(requestUrl).toContain('q=Berlin');
    expect(requestUrl).toContain('limit=3');
  });

  it('rejects an empty city name', async () => {
    vi.stubEnv('VITE_OPENWEATHER_API_KEY', 'test-key');

    await expect(searchCityCoordinates('  ')).rejects.toThrow('Enter a city name');
  });
});
