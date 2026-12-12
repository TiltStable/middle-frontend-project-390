export interface City {
  code: string;
  name: string;
  country?: string;
}

interface ApiErrorBody {
  code: string;
  message: string;
}

export async function fetchCities(): Promise<City[]> {
  const response = await fetch('/api/cities');
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Cities request failed with status ${response.status}`);
  }
  const data = (await response.json()) as City[];
  if (!Array.isArray(data)) {
    throw new Error('Unexpected /api/cities response shape: expected an array');
  }
  return data;
}
