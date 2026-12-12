import type { ApiErrorBody, Flight } from './types';

export interface FlightSearchParams {
  origin: string;
  destination: string;
  date: string;
  passengers: number;
}

export async function fetchFlights(params: FlightSearchParams): Promise<Flight[]> {
  const query = new URLSearchParams({
    origin: params.origin,
    destination: params.destination,
    date: params.date,
    passengers: String(params.passengers),
  });
  const response = await fetch(`/api/flights?${query.toString()}`);
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Flights request failed with status ${response.status}`);
  }
  const data = (await response.json()) as Flight[];
  if (!Array.isArray(data)) {
    throw new Error('Unexpected /api/flights response shape: expected an array');
  }
  return data;
}
