export interface CityCoordinates {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  state?: string;
}

interface OpenWeatherGeoResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

const GEOCODING_API_URL = 'https://api.openweathermap.org/geo/1.0/direct';

export async function searchCityCoordinates(
  city: string,
  limit = 1,
  signal?: AbortSignal,
): Promise<CityCoordinates[]> {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error('OpenWeather API key is missing');
  }

  const query = city.trim();
  if (!query) {
    throw new Error('Enter a city name');
  }

  const url = new URL(GEOCODING_API_URL);
  url.searchParams.set('q', query);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('appid', apiKey);

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`City search failed with status ${response.status}`);
  }

  const results = (await response.json()) as OpenWeatherGeoResult[];
  return results.map((result) => ({
    name: result.name,
    latitude: result.lat,
    longitude: result.lon,
    country: result.country,
    state: result.state,
  }));
}
