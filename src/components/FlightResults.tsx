import { Alert, Button, Group, Loader, Paper, Stack, Text } from '@mantine/core';
import { Link } from 'react-router';
import type { Flight } from '../api/types';
import { formatDuration, formatPrice, formatTime } from '../lib/format';

function FlightCard({ flight }: { flight: Flight }) {
  return (
    <Paper withBorder radius="md" p="md" data-testid="flight-result-item">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text fw={600}>
            {flight.airline.name} · {flight.flightNumber}
          </Text>
          <Text size="sm" c="dimmed">
            {flight.origin.name} → {flight.destination.name} · {formatTime(flight.departureAt)}{' '}
            {formatTime(flight.arrivalAt)} · {formatDuration(flight.durationMinutes)}
          </Text>
          <Text size="sm" c="dimmed">
            Осталось мест: {flight.seatsAvailable}
          </Text>
        </div>
        <Stack align="flex-end" gap="xs">
          <Text fw={700}>{formatPrice(flight.price.amount, flight.price.currency)}</Text>
          <Button component={Link} to={`/booking/${flight.id}`} data-testid="book-flight" size="xs">
            Забронировать
          </Button>
        </Stack>
      </Group>
    </Paper>
  );
}

interface FlightResultsProps {
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  flights: Flight[];
}

export default function FlightResults({ isPending, isError, error, flights }: FlightResultsProps) {
  // First load only: with keepPreviousData, `data` stays defined across
  // filter changes, so the previous list keeps rendering while fetching.
  if (isPending && flights.length === 0) {
    return <Loader size="sm" data-testid="flights-loading" />;
  }
  // An error wins over stale placeholder data: never show both.
  if (isError) {
    return (
      <Alert color="red" title="Не удалось загрузить рейсы" data-testid="flights-error">
        {error?.message ?? 'Попробуйте повторить поиск позже.'}
      </Alert>
    );
  }
  if (flights.length === 0) {
    return (
      <Text c="dimmed" data-testid="flights-empty">
        Рейсов не найдено. Попробуйте изменить параметры поиска.
      </Text>
    );
  }
  return (
    <Stack gap="md" data-testid="flight-results">
      {flights.map((flight) => (
        <FlightCard key={flight.id} flight={flight} />
      ))}
    </Stack>
  );
}
