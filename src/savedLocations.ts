import type { Units } from './services/weatherService';
import type { LocalStorageCodec } from './hooks/useLocalStorage';

export const SAVED_LOCATIONS_STORAGE_KEY = 'weather-dashboard:saved-locations';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedWeather;
  status: Status;
  error?: string;
}

export interface PersistedSavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedWeather;
}

export type SavedLocationsAction =
  | { type: 'locationAdded'; location: SavedLocation }
  | { type: 'locationRemoved'; id: string }
  | { type: 'refreshStarted'; id: string }
  | { type: 'refreshSucceeded'; id: string; weather: SavedWeather }
  | { type: 'refreshFailed'; id: string; error: string };

function normalizeCityName(name: string) {
  return name.trim().replaceAll(/\s+/gu, ' ').toLowerCase();
}

function updateLocation(
  locations: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
) {
  const index = locations.findIndex((location) => location.id === id);
  if (index === -1) {
    return locations;
  }

  return locations.map((location, currentIndex) =>
    currentIndex === index ? update(location) : location,
  );
}

export function savedLocationsReducer(
  locations: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'locationAdded': {
      const existing = locations.find(
        (location) => normalizeCityName(location.name) === normalizeCityName(action.location.name),
      );
      if (!existing) {
        return [...locations, action.location];
      }

      return locations.map((location) =>
        location.id === existing.id ? { ...action.location, id: existing.id } : location,
      );
    }
    case 'locationRemoved':
      return locations.filter((location) => location.id !== action.id);
    case 'refreshStarted':
      return updateLocation(locations, action.id, (location) => {
        const updatedLocation: SavedLocation = { ...location, status: 'loading' };
        delete updatedLocation.error;
        return updatedLocation;
      });
    case 'refreshSucceeded':
      return updateLocation(locations, action.id, (location) => {
        const updatedLocation: SavedLocation = {
          ...location,
          weather: action.weather,
          status: 'success',
        };
        delete updatedLocation.error;
        return updatedLocation;
      });
    case 'refreshFailed':
      return updateLocation(locations, action.id, (location) => ({
        ...location,
        status: 'error',
        error: action.error,
      }));
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parsePersistedLocation(value: unknown): SavedLocation {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    !value.id ||
    typeof value.name !== 'string' ||
    !value.name ||
    typeof value.latitude !== 'number' ||
    typeof value.longitude !== 'number' ||
    (value.units !== 'metric' && value.units !== 'imperial')
  ) {
    throw new Error('Saved locations contain an invalid location');
  }

  let weather: SavedWeather | undefined;
  if (value.weather !== undefined) {
    if (
      !isRecord(value.weather) ||
      typeof value.weather.tempC !== 'number' ||
      typeof value.weather.code !== 'number' ||
      typeof value.weather.fetchedAt !== 'number'
    ) {
      throw new Error('Saved locations contain invalid weather data');
    }

    weather = {
      tempC: value.weather.tempC,
      code: value.weather.code,
      fetchedAt: value.weather.fetchedAt,
    };
  }

  return {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    units: value.units,
    weather,
    status: weather ? 'success' : 'idle',
  };
}

export const savedLocationsStorageCodec: LocalStorageCodec<SavedLocation[]> = {
  deserialize(value) {
    if (!Array.isArray(value)) {
      throw new TypeError('Saved locations must be a list');
    }
    return value.map((location) => parsePersistedLocation(location));
  },
  serialize(locations) {
    return locations.map(
      ({ id, name, latitude, longitude, units, weather }): PersistedSavedLocation => ({
        id,
        name,
        latitude,
        longitude,
        units,
        weather,
      }),
    );
  },
};
