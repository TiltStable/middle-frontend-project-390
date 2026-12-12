export interface City {
  code: string;
  name: string;
  country?: string;
}

export interface Airline {
  code: string;
  name: string;
}

export interface Money {
  amount: number;
  currency: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  airline: Airline;
  origin: City;
  destination: City;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number;
  price: Money;
  seatsAvailable: number;
}

export interface ApiErrorBody {
  code: string;
  message: string;
}
