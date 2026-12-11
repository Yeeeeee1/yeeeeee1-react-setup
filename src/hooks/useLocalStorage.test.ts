import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';
import {
  SAVED_LOCATIONS_STORAGE_KEY,
  savedLocationsReducer,
  savedLocationsStorageCodec,
  type PersistedSavedLocation,
} from '../savedLocations';

const persistedMinsk: PersistedSavedLocation = {
  id: 'minsk-id',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  weather: { tempC: 4, code: 2, fetchedAt: 100 },
};

beforeEach(() => {
  window.localStorage.clear();
});

describe('useLocalStorage hydration', () => {
  it('hydrates saved locations and derives their non-loading status', () => {
    window.localStorage.setItem(SAVED_LOCATIONS_STORAGE_KEY, JSON.stringify([persistedMinsk]));

    const { result } = renderHook(() =>
      useLocalStorage(
        SAVED_LOCATIONS_STORAGE_KEY,
        savedLocationsReducer,
        [],
        savedLocationsStorageCodec,
      ),
    );

    expect(result.current[0]).toEqual([
      {
        ...persistedMinsk,
        status: 'success',
      },
    ]);
  });
});

describe('useLocalStorage persistence', () => {
  it('persists stable location data without transient status or error', () => {
    const { result } = renderHook(() =>
      useLocalStorage(
        SAVED_LOCATIONS_STORAGE_KEY,
        savedLocationsReducer,
        [],
        savedLocationsStorageCodec,
      ),
    );

    act(() => {
      result.current[1]({
        type: 'locationAdded',
        location: {
          ...persistedMinsk,
          status: 'success',
          error: 'Old request error',
        },
      });
    });

    act(() => {
      result.current[1]({ type: 'refreshStarted', id: persistedMinsk.id });
    });

    expect(window.localStorage.getItem(SAVED_LOCATIONS_STORAGE_KEY)).toBe(
      JSON.stringify([persistedMinsk]),
    );
  });
});
