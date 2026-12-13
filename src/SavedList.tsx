import { useEffect, useState, type Dispatch } from 'react';
import { fetchWeather } from './services/weatherService';
import { type SavedLocation, type SavedLocationsAction } from './savedLocations';

interface SavedListProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

function getTemperature(tempC: number, units: SavedLocation['units']) {
  const temperature = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  return `${Math.round(temperature)} ${units === 'metric' ? '°C' : '°F'}`;
}

function refreshSavedLocation(
  location: Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'units'>,
  signal: AbortSignal,
  dispatch: Dispatch<SavedLocationsAction>,
) {
  void fetchWeather(
    { latitude: location.latitude, longitude: location.longitude },
    location.units,
    signal,
  )
    .then((forecast) => {
      const tempC =
        location.units === 'metric'
          ? forecast.current.temperature2m
          : ((forecast.current.temperature2m - 32) * 5) / 9;

      dispatch({
        type: 'refreshSucceeded',
        id: location.id,
        weather: {
          tempC,
          code: forecast.current.weatherCode,
          fetchedAt: Date.now(),
        },
      });
    })
    .catch((caughtError: unknown) => {
      if (signal.aborted) {
        return;
      }

      dispatch({
        type: 'refreshFailed',
        id: location.id,
        error: caughtError instanceof Error ? caughtError.message : 'Unable to refresh weather',
      });
    });
}

function SavedLocationDetails({
  location,
  loading,
}: {
  location: SavedLocation;
  loading: boolean;
}) {
  return (
    <div className="saved-location-details">
      <h3 id={`saved-location-${location.id}`}>{location.name}</h3>
      {location.weather ? (
        <>
          <p className="saved-location-temperature">
            {getTemperature(location.weather.tempC, location.units)}
          </p>
          <p>Weather code: {location.weather.code}</p>
        </>
      ) : (
        <p>No cached weather available.</p>
      )}
      {loading && (
        <output className="saved-location-loading">
          <span className="weather-loading-spinner" aria-hidden="true" />
          Updating weather for {location.name}...
        </output>
      )}
      {location.status === 'error' && location.error && <p role="alert">{location.error}</p>}
    </div>
  );
}

function SavedLocationActions({
  location,
  loading,
  onRefresh,
  onRemove,
}: {
  location: SavedLocation;
  loading: boolean;
  onRefresh: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="saved-location-actions">
      <button
        type="button"
        className="search-button"
        aria-label={`Refresh weather for ${location.name}`}
        disabled={loading}
        onClick={onRefresh}
      >
        Refresh
      </button>
      <button
        type="button"
        className="saved-location-remove"
        aria-label={`Remove ${location.name}`}
        onClick={onRemove}
      >
        Remove
      </button>
    </div>
  );
}

function SavedLocationItem({
  location,
  dispatch,
}: {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}) {
  const [refreshVersion, setRefreshVersion] = useState(0);
  const { id, latitude, longitude, units } = location;

  useEffect(() => {
    if (refreshVersion === 0) {
      return;
    }

    const controller = new AbortController();
    dispatch({ type: 'refreshStarted', id });
    refreshSavedLocation({ id, latitude, longitude, units }, controller.signal, dispatch);
    return () => controller.abort();
  }, [dispatch, id, latitude, longitude, units, refreshVersion]);

  const loading = location.status === 'loading';

  return (
    <li className="saved-location-item">
      <article className="saved-location-card" aria-labelledby={`saved-location-${location.id}`}>
        <SavedLocationDetails location={location} loading={loading} />
        <SavedLocationActions
          location={location}
          loading={loading}
          onRefresh={() => setRefreshVersion((version) => version + 1)}
          onRemove={() => dispatch({ type: 'locationRemoved', id: location.id })}
        />
      </article>
    </li>
  );
}

export function SavedList({ locations, dispatch }: SavedListProps) {
  return (
    <section className="saved-list" aria-labelledby="saved-locations-title">
      <h2 id="saved-locations-title">Saved locations</h2>
      {locations.length === 0 ? (
        <p className="saved-list-empty">No saved locations yet.</p>
      ) : (
        <ul className="saved-location-list" aria-label="Saved locations">
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
