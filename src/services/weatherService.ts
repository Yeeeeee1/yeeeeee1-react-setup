export type Units = 'metric' | 'imperial';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface WeatherMetrics {
  temperature2m: number;
  relativeHumidity2m: number;
  apparentTemperature: number;
  precipitation: number;
  windSpeed10m: number;
}

export interface CurrentWeather extends WeatherMetrics {
  time: string;
  weatherCode: number;
}

export interface HourlyWeather {
  time: string[];
  temperature2m: number[];
  relativeHumidity2m: number[];
  apparentTemperature: number[];
  precipitation: number[];
  windSpeed10m: number[];
}

export interface WeatherForecast {
  latitude: number;
  longitude: number;
  utcOffsetSeconds: number;
  timezone: string;
  timezoneAbbreviation: string;
  elevation: number;
  current: CurrentWeather;
  hourly: HourlyWeather;
}

interface OpenMeteoCurrentResponse {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  wind_speed_10m: number;
  weather_code: number;
}

interface OpenMeteoHourlyResponse {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  precipitation: number[];
  wind_speed_10m: number[];
}

interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current: OpenMeteoCurrentResponse;
  hourly: OpenMeteoHourlyResponse;
}

const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const WEATHER_VARIABLES =
  'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m';
const CURRENT_WEATHER_VARIABLES = `${WEATHER_VARIABLES},weather_code`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isCurrentResponse(value: unknown): value is OpenMeteoCurrentResponse {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.time === 'string' &&
    typeof value.temperature_2m === 'number' &&
    typeof value.relative_humidity_2m === 'number' &&
    typeof value.apparent_temperature === 'number' &&
    typeof value.precipitation === 'number' &&
    typeof value.wind_speed_10m === 'number' &&
    typeof value.weather_code === 'number'
  );
}

function isHourlyResponse(value: unknown): value is OpenMeteoHourlyResponse {
  if (!isRecord(value)) {
    return false;
  }
  if (
    !isStringArray(value.time) ||
    !isNumberArray(value.temperature_2m) ||
    !isNumberArray(value.relative_humidity_2m) ||
    !isNumberArray(value.apparent_temperature) ||
    !isNumberArray(value.precipitation) ||
    !isNumberArray(value.wind_speed_10m)
  ) {
    return false;
  }
  const expectedLength = value.time.length;
  return (
    value.temperature_2m.length === expectedLength &&
    value.relative_humidity_2m.length === expectedLength &&
    value.apparent_temperature.length === expectedLength &&
    value.precipitation.length === expectedLength &&
    value.wind_speed_10m.length === expectedLength
  );
}

function isOpenMeteoResponse(value: unknown): value is OpenMeteoResponse {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    typeof value.utc_offset_seconds === 'number' &&
    typeof value.timezone === 'string' &&
    typeof value.timezone_abbreviation === 'string' &&
    typeof value.elevation === 'number' &&
    isCurrentResponse(value.current) &&
    isHourlyResponse(value.hourly)
  );
}

function createWeatherUrl(coordinates: Coordinates, units: Units) {
  const url = new URL(WEATHER_API_URL);
  url.searchParams.set('latitude', String(coordinates.latitude));
  url.searchParams.set('longitude', String(coordinates.longitude));
  url.searchParams.set('current', CURRENT_WEATHER_VARIABLES);
  url.searchParams.set('hourly', WEATHER_VARIABLES);
  url.searchParams.set('forecast_hours', '24');

  if (units === 'imperial') {
    url.searchParams.set('temperature_unit', 'fahrenheit');
    url.searchParams.set('wind_speed_unit', 'mph');
    url.searchParams.set('precipitation_unit', 'inch');
  }
  return url;
}

function normalizeWeatherResponse(data: OpenMeteoResponse): WeatherForecast {
  return {
    latitude: data.latitude,
    longitude: data.longitude,
    utcOffsetSeconds: data.utc_offset_seconds,
    timezone: data.timezone,
    timezoneAbbreviation: data.timezone_abbreviation,
    elevation: data.elevation,
    current: {
      time: data.current.time,
      temperature2m: data.current.temperature_2m,
      relativeHumidity2m: data.current.relative_humidity_2m,
      apparentTemperature: data.current.apparent_temperature,
      precipitation: data.current.precipitation,
      windSpeed10m: data.current.wind_speed_10m,
      weatherCode: data.current.weather_code,
    },
    hourly: {
      time: data.hourly.time,
      temperature2m: data.hourly.temperature_2m,
      relativeHumidity2m: data.hourly.relative_humidity_2m,
      apparentTemperature: data.hourly.apparent_temperature,
      precipitation: data.hourly.precipitation,
      windSpeed10m: data.hourly.wind_speed_10m,
    },
  };
}

export async function fetchWeather(
  coordinates: Coordinates,
  units: Units = 'metric',
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  const response = await fetch(createWeatherUrl(coordinates, units), { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }

  const data: unknown = await response.json();
  if (!isOpenMeteoResponse(data)) {
    throw new Error('Weather API returned incomplete weather data');
  }
  return normalizeWeatherResponse(data);
}
