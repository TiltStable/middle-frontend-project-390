export interface FlightSearch {
  origin: string;
  destination: string;
  date: string;
  passengers: number;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const MIN_PASSENGERS = 1;
export const MAX_PASSENGERS = 9;

export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DEFAULT_SEARCH: FlightSearch = {
  origin: 'MOW',
  destination: 'LED',
  date: todayUtc(),
  passengers: 1,
};

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function normalizePassengers(value: string | null): number {
  if (value === null || !/^\d+$/.test(value)) {
    return DEFAULT_SEARCH.passengers;
  }
  const parsed = Number.parseInt(value, 10);
  if (parsed < MIN_PASSENGERS || parsed > MAX_PASSENGERS) {
    return DEFAULT_SEARCH.passengers;
  }
  return parsed;
}

/**
 * Reads flight search from URL params. Every invalid or missing field
 * falls back to its default, so a deep link can never break the page.
 */
export function parseFlightSearch(params: URLSearchParams): FlightSearch {
  const origin = params.get('origin')?.trim() || DEFAULT_SEARCH.origin;
  const destination = params.get('destination')?.trim() || DEFAULT_SEARCH.destination;
  const rawDate = params.get('date')?.trim() || '';
  return {
    origin,
    destination,
    date: isValidDate(rawDate) ? rawDate : DEFAULT_SEARCH.date,
    passengers: normalizePassengers(params.get('passengers')),
  };
}

export function toSearchParams(search: FlightSearch): URLSearchParams {
  return new URLSearchParams({
    origin: search.origin,
    destination: search.destination,
    date: search.date,
    passengers: String(search.passengers),
  });
}
