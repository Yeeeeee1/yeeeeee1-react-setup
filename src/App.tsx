import { useState } from 'react';
import { WeatherCard } from './WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
function DashboardHeader() {
  return (
    <header className="dashboard-header">
      <div>
        <p className="eyebrow">Weather dashboard</p>
        <h1 id="dashboard-title">Weather Dashboard</h1>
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

export function App() {
  const [city, setCity] = useState('');
  const weatherSearch = useWeatherSearch();

  return (
    <main className="app-shell">
      <section className="weather-dashboard" aria-labelledby="dashboard-title">
        <DashboardHeader />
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
      </section>
    </main>
  );
}
