import type { ApiErrorBody, Booking, Flight, Passenger } from './types';

export class FlightNotFoundError extends Error {
  constructor() {
    super('Рейс не найден');
    this.name = 'FlightNotFoundError';
  }
}

export class BookingNotFoundError extends Error {
  constructor() {
    super('Бронь не найдена');
    this.name = 'BookingNotFoundError';
  }
}

export async function fetchFlightById(id: string): Promise<Flight> {
  const response = await fetch(`/api/flights/${encodeURIComponent(id)}`);
  if (response.status === 404) {
    throw new FlightNotFoundError();
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Flight request failed with status ${response.status}`);
  }
  const data = (await response.json()) as Flight;
  if (typeof data?.id !== 'string') {
    throw new Error('Unexpected /api/flights/{id} response shape');
  }
  return data;
}

export interface CreateBookingPayload {
  flightId: string;
  contact: { email: string; phone: string };
  passengers: Passenger[];
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Booking request failed with status ${response.status}`);
  }
  const data = (await response.json()) as Booking;
  if (typeof data?.code !== 'string') {
    throw new Error('Unexpected /api/bookings response shape');
  }
  return data;
}

/**
 * Loads a booking by its code plus the passenger last name (the second
 * access factor per contract). 404 covers both an unknown code and a
 * mismatching last name — the server never distinguishes them.
 */
export async function fetchBookingByCode(code: string, lastName: string): Promise<Booking> {
  // URLSearchParams percent-encodes values itself; encoding lastName here too
  // would double-encode non-ASCII last names.
  const query = new URLSearchParams({ lastName });
  const response = await fetch(`/api/bookings/${encodeURIComponent(code)}?${query.toString()}`);
  if (response.status === 404) {
    throw new BookingNotFoundError();
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Booking lookup failed with status ${response.status}`);
  }
  const data = (await response.json()) as Booking;
  if (typeof data?.code !== 'string') {
    throw new Error('Unexpected /api/bookings/{code} response shape');
  }
  return data;
}

export async function cancelBooking(code: string, lastName: string): Promise<Booking> {
  const response = await fetch(`/api/bookings/${encodeURIComponent(code)}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lastName }),
  });
  if (response.status === 404) {
    throw new BookingNotFoundError();
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new Error(body?.message ?? `Booking cancel failed with status ${response.status}`);
  }
  const data = (await response.json()) as Booking;
  if (typeof data?.code !== 'string') {
    throw new Error('Unexpected /api/bookings/{code}/cancel response shape');
  }
  return data;
}
