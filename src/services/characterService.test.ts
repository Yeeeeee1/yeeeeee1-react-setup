import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacterPage } from './characterService';

const character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

const pageResponse = {
  info: {
    count: 826,
    pages: 42,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [character],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacterPage', () => {
  it('requests a page with the optional name filter and maps the response', async () => {
    const controller = new AbortController();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(pageResponse), { status: 200 }),
    );

    await expect(
      fetchCharacterPage({ page: 2, search: 'Rick', signal: controller.signal }),
    ).resolves.toEqual(pageResponse);

    const [request, options] = vi.mocked(fetch).mock.calls[0];
    const url = new URL(String(request));
    expect(url.pathname).toBe('/api/character');
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('name')).toBe('Rick');
    expect(options?.signal).toBe(controller.signal);
  });

  it('omits a blank search and rejects invalid pages', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(pageResponse), { status: 200 }));

    await expect(fetchCharacterPage({ page: 0 })).rejects.toThrow(
      'Page must be a positive integer',
    );
    expect(fetchMock).not.toHaveBeenCalled();

    await fetchCharacterPage({ page: 1, search: '   ' });
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.has('name')).toBe(false);
  });

  it('reports failed and malformed API responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 503 }));
    await expect(fetchCharacterPage({ page: 1 })).rejects.toThrow(
      'Character request failed with status 503',
    );

    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ results: [] })));
    await expect(fetchCharacterPage({ page: 1 })).rejects.toThrow(
      'Character API returned an invalid response',
    );
  });
});

describe('fetchCharacterById', () => {
  it('requests and validates a single character with the supplied abort signal', async () => {
    const controller = new AbortController();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(character), { status: 200 }),
    );

    await expect(fetchCharacterById({ id: 1, signal: controller.signal })).resolves.toEqual(
      character,
    );

    const [request, options] = vi.mocked(fetch).mock.calls[0];
    expect(new URL(String(request)).pathname).toBe('/api/character/1');
    expect(options?.signal).toBe(controller.signal);
  });

  it('rejects invalid IDs, failed responses, and malformed character data', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    await expect(fetchCharacterById({ id: 0 })).rejects.toThrow(
      'Character ID must be a positive integer',
    );
    expect(fetchMock).not.toHaveBeenCalled();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(fetchCharacterById({ id: 404 })).rejects.toThrow(
      'Character detail request failed with status 404',
    );

    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ id: 2 })));
    await expect(fetchCharacterById({ id: 2 })).rejects.toThrow(
      'Character API returned an invalid character',
    );
  });
});
