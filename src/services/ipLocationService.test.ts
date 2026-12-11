import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentIpLocation } from './ipLocationService';

function mockIpResponse(body: object) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status: 200 }),
  );
}

describe('fetchCurrentIpLocation', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_IPSTACK_ACCESS_KEY', 'test-key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns city coordinates from the requester IP lookup', async () => {
    mockIpResponse({ city: 'Minsk', latitude: 53.9, longitude: 27.56 });

    await expect(fetchCurrentIpLocation()).resolves.toEqual({
      city: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
  });

  it('reports an API error response', async () => {
    mockIpResponse({ success: false, error: { info: 'Invalid access key' } });

    await expect(fetchCurrentIpLocation()).rejects.toThrow('Invalid access key');
  });

  it('rejects a response without a city or coordinates', async () => {
    mockIpResponse({ city: 'Minsk' });

    await expect(fetchCurrentIpLocation()).rejects.toThrow(
      'IPStack did not return a city and coordinates',
    );
  });
});
