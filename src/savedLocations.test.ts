import { expect, it } from 'vitest';
import { savedLocationsReducer, type SavedLocation } from './savedLocations';

const savedMinsk: SavedLocation = {
  id: 'minsk-id',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  weather: { tempC: 4, code: 2, fetchedAt: 100 },
  status: 'success',
};

it('adds a location', () => {
  const added = savedLocationsReducer([], {
    type: 'locationAdded',
    location: savedMinsk,
  });
  expect(added).toEqual([savedMinsk]);
});

it('replaces a matching normalized city while preserving its id', () => {
  const added = savedLocationsReducer([], {
    type: 'locationAdded',
    location: savedMinsk,
  });
  const updated = savedLocationsReducer(added, {
    type: 'locationAdded',
    location: {
      ...savedMinsk,
      id: 'new-id',
      name: '  MINSK  ',
      units: 'imperial',
    },
  });

  expect(updated).toEqual([
    {
      ...savedMinsk,
      name: '  MINSK  ',
      units: 'imperial',
    },
  ]);
});

it('removes a location by id', () => {
  expect(savedLocationsReducer([savedMinsk], { type: 'locationRemoved', id: 'minsk-id' })).toEqual(
    [],
  );
});

it('sets the loading status and preserves cached weather', () => {
  const loading = savedLocationsReducer([savedMinsk], {
    type: 'refreshStarted',
    id: 'minsk-id',
  });
  expect(loading).toEqual([{ ...savedMinsk, status: 'loading' }]);
});

it('keeps cached weather and reports a refresh error', () => {
  const failed = savedLocationsReducer([savedMinsk], {
    type: 'refreshFailed',
    id: 'minsk-id',
    error: 'Weather request failed',
  });
  expect(failed).toEqual([
    {
      ...savedMinsk,
      status: 'error',
      error: 'Weather request failed',
    },
  ]);
});

it('replaces cached weather and clears the error after a successful refresh', () => {
  const failed = savedLocationsReducer([savedMinsk], {
    type: 'refreshFailed',
    id: 'minsk-id',
    error: 'Previous error',
  });
  const succeeded = savedLocationsReducer(failed, {
    type: 'refreshSucceeded',
    id: 'minsk-id',
    weather: { tempC: 7, code: 1, fetchedAt: 200 },
  });
  expect(succeeded).toEqual([
    {
      ...savedMinsk,
      weather: { tempC: 7, code: 1, fetchedAt: 200 },
      status: 'success',
    },
  ]);
});

it('ignores refresh results for locations that are no longer saved', () => {
  const locations = [savedMinsk];

  expect(
    savedLocationsReducer(locations, {
      type: 'refreshFailed',
      id: 'removed-id',
      error: 'Network error',
    }),
  ).toBe(locations);
});
