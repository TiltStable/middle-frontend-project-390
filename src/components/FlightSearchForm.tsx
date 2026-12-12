import { useState } from 'react';
import { Alert, Button, Input, InputWrapper } from '@mantine/core';
import type { City } from '../api/types';
import { MAX_PASSENGERS, type FlightSearch } from '../lib/searchParams';

interface FlightSearchFormProps {
  cities: City[] | undefined;
  citiesLoading: boolean;
  citiesError: string | null;
  initial: FlightSearch;
  onSubmit: (search: FlightSearch) => void;
}

const PASSENGER_OPTIONS = Array.from({ length: MAX_PASSENGERS }, (_, index) => index + 1);

export default function FlightSearchForm({
  cities,
  citiesLoading,
  citiesError,
  initial,
  onSubmit,
}: FlightSearchFormProps) {
  const [origin, setOrigin] = useState(initial.origin);
  const [destination, setDestination] = useState(initial.destination);
  const [date, setDate] = useState(initial.date);
  const [passengers, setPassengers] = useState(initial.passengers);

  const citiesAvailable = (cities ?? []).length > 0;

  return (
    <form
      data-testid="flight-search-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ origin, destination, date, passengers });
      }}
    >
      {citiesError && (
        <Alert color="yellow" title="Не удалось загрузить города" mb="md">
          Поиск работает с городами по умолчанию.
        </Alert>
      )}
      <InputWrapper label="Откуда" mb="sm">
        <select
          className="native-select"
          data-testid="search-origin"
          value={origin}
          onChange={(event) => setOrigin(event.target.value)}
          disabled={citiesLoading || !citiesAvailable}
        >
          {(cities ?? []).map((city) => (
            <option key={city.code} value={city.code}>
              {city.name}
            </option>
          ))}
        </select>
      </InputWrapper>
      <InputWrapper label="Куда" mb="sm">
        <select
          className="native-select"
          data-testid="search-destination"
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          disabled={citiesLoading || !citiesAvailable}
        >
          {(cities ?? []).map((city) => (
            <option key={city.code} value={city.code}>
              {city.name}
            </option>
          ))}
        </select>
      </InputWrapper>
      <InputWrapper label="Дата вылета" mb="sm">
        <Input
          type="date"
          data-testid="search-date"
          value={date}
          onChange={(event) => setDate(event.currentTarget.value)}
          required
        />
      </InputWrapper>
      <InputWrapper label="Пассажиры" mb="md">
        <select
          className="native-select"
          data-testid="search-passengers"
          value={passengers}
          onChange={(event) => setPassengers(Number(event.target.value))}
        >
          {PASSENGER_OPTIONS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </InputWrapper>
      <Button type="submit" data-testid="search-submit" fullWidth>
        Найти
      </Button>
    </form>
  );
}
