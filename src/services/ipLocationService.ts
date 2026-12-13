export interface IpLocation {
  city: string;
  latitude: number;
  longitude: number;
}

interface IpStackError {
  info?: string;
}

interface IpStackResponse {
  success?: boolean;
  error?: IpStackError;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

const IPSTACK_API_URL = 'https://api.ipstack.com/check';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseLocation(payload: unknown): IpLocation {
  if (!isRecord(payload)) {
    throw new Error('IPStack returned an invalid response');
  }

  const data = payload as IpStackResponse;
  if (data.success === false) {
    throw new Error(data.error?.info ?? 'IPStack could not determine your location');
  }
  if (
    typeof data.city !== 'string' ||
    !data.city ||
    typeof data.latitude !== 'number' ||
    typeof data.longitude !== 'number'
  ) {
    throw new Error('IPStack did not return a city and coordinates');
  }

  return {
    city: data.city,
    latitude: data.latitude,
    longitude: data.longitude,
  };
}

export async function fetchCurrentIpLocation(signal?: AbortSignal): Promise<IpLocation> {
  const accessKey = import.meta.env.VITE_IPSTACK_ACCESS_KEY as string | undefined;
  if (!accessKey) {
    throw new Error('IPStack access key is missing');
  }

  const url = new URL(IPSTACK_API_URL);
  url.searchParams.set('access_key', accessKey);
  url.searchParams.set('fields', 'city,latitude,longitude');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`IP location request failed with status ${response.status}`);
  }

  return parseLocation(await response.json());
}
