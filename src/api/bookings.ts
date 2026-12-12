import type { ApiErrorBody, Booking, Flight, Passenger } from './types';

export class FlightNotFoundError extends Error {
  constructor() {
    super('Рейс не найден');
    this.name = 'FlightNotFoundError';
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
