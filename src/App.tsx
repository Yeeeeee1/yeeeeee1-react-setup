import { useState, type Dispatch } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router';
import { SavedList } from './SavedList';
import { ErrorBoundary } from './ErrorBoundary';
import { WeatherCard } from './WeatherCard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { Units, WeatherForecast } from './services/weatherService';
import {
  SAVED_LOCATIONS_STORAGE_KEY,
  savedLocationsReducer,
  savedLocationsStorageCodec,
  type SavedLocation,
  type SavedLocationsAction,
} from './savedLocations';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
function DashboardHeader({ showErrorTest }: { showErrorTest?: boolean }) {
  return (
    <header className="dashboard-header">
      <div>
        <p className="eyebrow">Weather dashboard</p>
        <h1 id="dashboard-title">Weather Dashboard</h1>
        {showErrorTest && <ErrorTestButton />}
      </div>
      <span className="weather-icon" aria-hidden="true">
        ☀
      </span>
    </header>
  );
}

interface SearchPanelProps {
  city: string;
  unit: 'metric' | 'imperial';
  onCityChange: (city: string) => void;
  onUnitChange: (unit: 'metric' | 'imperial') => void;
  onSearch: () => void;
}

function SearchPanel({ city, unit, onCityChange, onUnitChange, onSearch }: SearchPanelProps) {
  return (
    <form
      className="search-panel"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <label className="search-field">
        <span>City</span>
        <input
          type="text"
          placeholder="Enter a city"
          value={city}
          onChange={(event) => onCityChange(event.target.value)}
        />
      </label>

      <div className="unit-selector" aria-label="Temperature units">
        <button
          type="button"
          className={unit === 'metric' ? 'unit-button active' : 'unit-button'}
          onClick={() => onUnitChange('metric')}
        >
          metric
        </button>
        <button
          type="button"
          className={unit === 'imperial' ? 'unit-button active' : 'unit-button'}
          onClick={() => onUnitChange('imperial')}
        >
          imperial
        </button>
      </div>

      <button type="submit" className="search-button">
        Search
      </button>
    </form>
  );
}

function saveCurrentWeather(
  forecast: WeatherForecast,
  cityName: string,
  units: Units,
  dispatch: Dispatch<SavedLocationsAction>,
) {
  const tempC =
    units === 'metric'
      ? forecast.current.temperature2m
      : ((forecast.current.temperature2m - 32) * 5) / 9;

  dispatch({
    type: 'locationAdded',
    location: {
      id: crypto.randomUUID(),
      name: cityName,
      latitude: forecast.latitude,
      longitude: forecast.longitude,
      units,
      weather: {
        tempC,
        code: forecast.current.weatherCode,
        fetchedAt: Date.now(),
      },
      status: 'success',
    },
  });
}

function SaveWeatherButton({
  forecast,
  cityName,
  units,
  loading,
  error,
  dispatch,
}: {
  forecast?: WeatherForecast;
  cityName: string;
  units: Units;
  loading: boolean;
  error: string;
  dispatch: Dispatch<SavedLocationsAction>;
}) {
  if (!forecast || !cityName || loading || error) {
    return null;
  }

  const availableForecast = forecast;

  return (
    <button
      type="button"
      className="search-button save-location-button"
      onClick={() => saveCurrentWeather(availableForecast, cityName, units, dispatch)}
    >
      Save current weather
    </button>
  );
}

function ErrorTestButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from dashboard');
  }

  return (
    <button
      type="button"
      className="search-button error-test-button"
      onClick={() => setShouldThrow(true)}
    >
      Trigger test error
    </button>
  );
}

function DashboardPage({
  locations,
  dispatch,
}: {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}) {
  const [city, setCity] = useState('');
  const weatherSearch = useWeatherSearch();

  return (
    <main className="app-shell">
      <ErrorBoundary>
        <section className="weather-dashboard" aria-labelledby="dashboard-title">
          <DashboardHeader showErrorTest />
          <nav className="dashboard-navigation" aria-label="Dashboard navigation">
            <Link to="/saved-locations">Saved locations ({locations.length})</Link>
          </nav>
          <SearchPanel
            city={city}
            unit={weatherSearch.unit}
            onCityChange={setCity}
            onUnitChange={weatherSearch.changeUnit}
            onSearch={() => weatherSearch.startSearch(city)}
          />
          <WeatherCard
            forecast={weatherSearch.forecast}
            cityName={weatherSearch.cityName}
            units={weatherSearch.unit}
            loading={weatherSearch.loading}
            error={weatherSearch.error}
          />
          <SaveWeatherButton
            forecast={weatherSearch.forecast}
            cityName={weatherSearch.cityName}
            units={weatherSearch.unit}
            loading={weatherSearch.loading}
            error={weatherSearch.error}
            dispatch={dispatch}
          />
        </section>
      </ErrorBoundary>
    </main>
  );
}

function SavedLocationsPage({
  locations,
  dispatch,
}: {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}) {
  return (
    <main className="app-shell">
      <section className="weather-dashboard" aria-labelledby="dashboard-title">
        <DashboardHeader />
        <nav className="dashboard-navigation" aria-label="Dashboard navigation">
          <Link to="/">Search weather</Link>
        </nav>
        <SavedList locations={locations} dispatch={dispatch} />
      </section>
    </main>
  );
}

export function App() {
  const [locations, dispatch] = useLocalStorage(
    SAVED_LOCATIONS_STORAGE_KEY,
    savedLocationsReducer,
    [],
    savedLocationsStorageCodec,
  );

  return (
    <Routes>
      <Route path="/" element={<DashboardPage locations={locations} dispatch={dispatch} />} />
      <Route
        path="/saved-locations"
        element={<SavedLocationsPage locations={locations} dispatch={dispatch} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
