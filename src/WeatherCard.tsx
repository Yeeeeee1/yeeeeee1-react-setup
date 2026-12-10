import type {
  CurrentWeather,
  HourlyWeather,
  Units,
  WeatherForecast,
} from './services/weatherService';

interface WeatherCardProps {
  forecast?: WeatherForecast;
  cityName?: string;
  units: Units;
  loading?: boolean;
  error?: string;
}

function formatTime(time: string) {
  return time.slice(time.indexOf('T') + 1, time.indexOf('T') + 6);
}

function formatDecimal(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
}

function CurrentMetrics({ current, units }: { current: CurrentWeather; units: Units }) {
  const temperatureUnit = units === 'metric' ? '°C' : '°F';
  const windUnit = units === 'metric' ? 'km/h' : 'mph';
  const precipitationUnit = units === 'metric' ? 'mm' : 'in';

  return (
    <dl className="weather-metrics">
      <div>
        <dt>Feels like</dt>
        <dd>
          {Math.round(current.apparentTemperature)} {temperatureUnit}
        </dd>
      </div>
      <div>
        <dt>Humidity</dt>
        <dd>{Math.round(current.relativeHumidity2m)}%</dd>
      </div>
      <div>
        <dt>Wind</dt>
        <dd>
          {formatDecimal(current.windSpeed10m)} {windUnit}
        </dd>
      </div>
      <div>
        <dt>Precipitation</dt>
        <dd>
          {formatDecimal(current.precipitation)} {precipitationUnit}
        </dd>
      </div>
    </dl>
  );
}

function CurrentConditions({
  current,
  cityName,
  units,
}: {
  current: CurrentWeather;
  cityName?: string;
  units: Units;
}) {
  const temperatureUnit = units === 'metric' ? '°C' : '°F';

  return (
    <section className="current-weather" aria-labelledby="current-weather-title">
      <div className="current-summary">
        <div>
          <p className="weather-eyebrow">Current conditions</p>
          <h2 id="current-weather-title">{cityName ?? 'Current weather'}</h2>
          <time dateTime={current.time}>{formatTime(current.time)}</time>
        </div>
        <p className="current-temperature">
          {Math.round(current.temperature2m)} {temperatureUnit}
        </p>
      </div>
      <CurrentMetrics current={current} units={units} />
    </section>
  );
}

function HourlyForecast({
  hourly,
  timezoneAbbreviation,
  units,
}: {
  hourly: HourlyWeather;
  timezoneAbbreviation: string;
  units: Units;
}) {
  const temperatureUnit = units === 'metric' ? '°C' : '°F';
  const windUnit = units === 'metric' ? 'km/h' : 'mph';
  const precipitationUnit = units === 'metric' ? 'mm' : 'in';

  return (
    <section className="hourly-weather" aria-labelledby="hourly-weather-title">
      <div className="hourly-heading">
        <h2 id="hourly-weather-title">Next 24 hours</h2>
        <span>{timezoneAbbreviation}</span>
      </div>
      <ol className="hourly-strip" aria-label="Hourly weather forecast">
        {hourly.time.slice(0, 24).map((time, index) => (
          <li className="hourly-item" key={time}>
            <time dateTime={time}>{formatTime(time)}</time>
            <strong>
              {Math.round(hourly.temperature2m[index])} {temperatureUnit}
            </strong>
            <span>Feels {Math.round(hourly.apparentTemperature[index])}°</span>
            <span>Humidity {Math.round(hourly.relativeHumidity2m[index])}%</span>
            <span>
              Wind {formatDecimal(hourly.windSpeed10m[index])} {windUnit}
            </span>
            <span>
              Precip. {formatDecimal(hourly.precipitation[index])} {precipitationUnit}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function WeatherCard({
  forecast,
  cityName,
  units,
  loading = false,
  error,
}: WeatherCardProps) {
  if (loading) {
    return (
      <output className="weather-loading">
        <span className="weather-loading-spinner" aria-hidden="true" />
        <span>Loading weather...</span>
      </output>
    );
  }
  if (error) {
    return <div role="alert">{error}</div>;
  }
  if (!forecast) {
    return <div></div>;
  }

  return (
    <div className="weather-content">
      <CurrentConditions current={forecast.current} cityName={cityName} units={units} />
      <HourlyForecast
        hourly={forecast.hourly}
        timezoneAbbreviation={forecast.timezoneAbbreviation}
        units={units}
      />
    </div>
  );
}
