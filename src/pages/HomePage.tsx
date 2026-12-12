import { Container, Stack, Title } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { fetchCities } from '../api/cities';
import { fetchFlights } from '../api/flights';
import FlightResults from '../components/FlightResults';
import FlightSearchForm from '../components/FlightSearchForm';
import { parseFlightSearch, toSearchParams } from '../lib/searchParams';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = parseFlightSearch(searchParams);

  const citiesQuery = useQuery({
    queryKey: ['cities'],
    queryFn: fetchCities,
    staleTime: Infinity,
  });

  const flightsQuery = useQuery({
    queryKey: ['flights', search.origin, search.destination, search.date, search.passengers],
    queryFn: () => fetchFlights(search),
    placeholderData: keepPreviousData,
  });

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Title order={1}>Поиск рейсов</Title>
        <FlightSearchForm
          key={`${search.origin}-${search.destination}-${search.date}-${search.passengers}`}
          cities={citiesQuery.data}
          citiesLoading={citiesQuery.isPending}
          citiesError={citiesQuery.isError ? (citiesQuery.error.message ?? null) : null}
          initial={search}
          onSubmit={(next) => setSearchParams(toSearchParams(next))}
        />
        <FlightResults
          isPending={flightsQuery.isPending}
          isError={flightsQuery.isError}
          error={flightsQuery.error}
          flights={flightsQuery.data ?? []}
        />
      </Stack>
    </Container>
  );
}
