import { useState } from 'react';
import { useWeatherRequest } from './useWeatherRequest';

export function useWeatherSearch() {
  const [request, setRequest] = useState({ city: '' });
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const weatherRequest = useWeatherRequest(request, unit);

  function startSearch(city: string) {
    const query = city.trim();
    if (query) {
      weatherRequest.resetRequest();
      setRequest({ city: query });
    }
  }

  function changeUnit(nextUnit: 'metric' | 'imperial') {
    if (nextUnit !== unit) {
      weatherRequest.resetRequest();
      setUnit(nextUnit);
    }
  }

  return {
    unit,
    ...weatherRequest,
    startSearch,
    changeUnit,
  };
}
