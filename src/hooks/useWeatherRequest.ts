import { useEffect, useState } from 'react';
import { searchCityCoordinates } from '../services/geocodingService';
import { fetchCurrentIpLocation } from '../services/ipLocationService';
import { fetchWeather, type WeatherForecast } from '../services/weatherService';

async function loadCurrentIpWeather(unit: 'metric' | 'imperial', signal: AbortSignal) {
  const location = await fetchCurrentIpLocation(signal);
  const forecast = await fetchWeather(
    { latitude: location.latitude, longitude: location.longitude },
    unit,
    signal,
  );
  return { forecast, cityName: location.city };
}

async function loadWeather(
  submittedCity: string,
  unit: 'metric' | 'imperial',
  signal: AbortSignal,
) {
  if (!submittedCity) {
    return loadCurrentIpWeather(unit, signal);
  }

  const locations = await searchCityCoordinates(submittedCity, 1, signal);
  const location = locations[0];
  if (!location) {
    throw new Error(`City "${submittedCity}" was not found`);
  }
  const forecast = await fetchWeather(
    { latitude: location.latitude, longitude: location.longitude },
    unit,
    signal,
  );
  return { forecast, cityName: location.name };
}

export interface WeatherSearchRequest {
  city: string;
}

export function useWeatherRequest(request: WeatherSearchRequest, unit: 'metric' | 'imperial') {
  const [forecast, setForecast] = useState<WeatherForecast>();
  const [cityName, setCityName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    void loadWeather(request.city, unit, controller.signal)
      .then((result) => {
        setForecast(result.forecast);
        setCityName(result.cityName);
      })
      .catch((caughtError: unknown) => {
        if (caughtError instanceof DOMException && caughtError.name === 'AbortError') {
          return;
        }
        setError(caughtError instanceof Error ? caughtError.message : 'Unable to load weather');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [request, unit]);

  function resetRequest() {
    setLoading(true);
    setError('');
    setForecast(undefined);
  }

  return { forecast, cityName, loading, error, resetRequest };
}
