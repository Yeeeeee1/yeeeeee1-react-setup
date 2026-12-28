export interface CharacterLocation {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: CharacterLocation;
  location: CharacterLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharacterPage {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

export interface CharacterPageQuery {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

export interface CharacterDetailQuery {
  id: number;
  signal?: AbortSignal;
}

const CHARACTERS_API_URL = 'https://rickandmortyapi.com/api/character';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCharacterLocation(value: unknown): value is CharacterLocation {
  return isRecord(value) && typeof value.name === 'string' && typeof value.url === 'string';
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.type === 'string' &&
    typeof value.gender === 'string' &&
    isCharacterLocation(value.origin) &&
    isCharacterLocation(value.location) &&
    typeof value.image === 'string' &&
    Array.isArray(value.episode) &&
    value.episode.every((episode) => typeof episode === 'string') &&
    typeof value.url === 'string' &&
    typeof value.created === 'string'
  );
}

function isCharacterPage(value: unknown): value is CharacterPage {
  return (
    isRecord(value) &&
    isRecord(value.info) &&
    typeof value.info.count === 'number' &&
    typeof value.info.pages === 'number' &&
    (typeof value.info.next === 'string' || value.info.next === null) &&
    (typeof value.info.prev === 'string' || value.info.prev === null) &&
    Array.isArray(value.results) &&
    value.results.every(isCharacter)
  );
}

export async function fetchCharacterPage({
  page,
  search,
  signal,
}: CharacterPageQuery): Promise<CharacterPage> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error('Page must be a positive integer');
  }

  const url = new URL(CHARACTERS_API_URL);
  url.searchParams.set('page', String(page));
  const query = search?.trim();
  if (query) {
    url.searchParams.set('name', query);
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Character request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!isCharacterPage(payload)) {
    throw new Error('Character API returned an invalid response');
  }

  return payload;
}

export async function fetchCharacterById({ id, signal }: CharacterDetailQuery): Promise<Character> {
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Character ID must be a positive integer');
  }

  const response = await fetch(`${CHARACTERS_API_URL}/${id}`, { signal });
  if (!response.ok) {
    throw new Error(`Character detail request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!isCharacter(payload)) {
    throw new Error('Character API returned an invalid character');
  }

  return payload;
}
