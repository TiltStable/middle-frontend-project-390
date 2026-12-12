import { Alert, Badge, Button, Container, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { createBooking, fetchFlightById, FlightNotFoundError } from '../api/bookings';
import type { Booking, Flight } from '../api/types';
import BookingForm, { type BookingFormPayload } from '../components/BookingForm';
import { formatDuration, formatPrice, formatTime } from '../lib/format';

function humanizeBookingError(error: Error | null): string {
  if (!error) {
    return 'Не удалось оформить бронь. Попробуйте ещё раз.';
  }
  // Network failures surface as TypeError across browsers (message text varies).
  if (error instanceof TypeError) {
    return 'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.';
  }
  return error.message;
}

function FlightSummary({ flight }: { flight: Flight }) {
  return (
    <Paper withBorder radius="md" p="md" data-testid="booking-flight">
      <Text fw={600}>
        {flight.airline.name} · {flight.flightNumber}
      </Text>
      <Text size="sm" c="dimmed">
        {flight.origin.name} → {flight.destination.name} · {formatTime(flight.departureAt)}{' '}
        {formatTime(flight.arrivalAt)} · {formatDuration(flight.durationMinutes)}
      </Text>
      <Text fw={700} mt="xs">
        {formatPrice(flight.price.amount, flight.price.currency)}
      </Text>
    </Paper>
  );
}

function BookingSuccessPanel({ booking }: { booking: Booking }) {
  return (
    <Paper withBorder radius="md" p="xl" data-testid="booking-success">
      <Stack gap="sm" align="center">
        <Title order={2}>Бронь оформлена!</Title>
        <Badge size="lg" color="teal" variant="light">
          {booking.status === 'confirmed' ? 'Подтверждена' : booking.status}
        </Badge>
        <Text size="sm" c="dimmed">
          Код бронирования
        </Text>
        <Text ff="monospace" fw={700} fz="xl" data-testid="booking-code">
          {booking.code}
        </Text>
        <Text size="sm">
          {booking.flight.airline.name} · {booking.flight.flightNumber} ·{' '}
          {formatPrice(booking.totalPrice.amount, booking.totalPrice.currency)}
        </Text>
        <Text size="sm" c="dimmed">
          Сохраните код, чтобы найти бронь на странице поиска брони.
        </Text>
      </Stack>
    </Paper>
  );
}

export default function BookingPage() {
  const { flightId } = useParams();
  const bookingMutation = useMutation({ mutationFn: createBooking });

  const flightQuery = useQuery({
    queryKey: ['flight', flightId],
    queryFn: () => fetchFlightById(flightId as string),
    enabled: Boolean(flightId),
  });

  const handleSubmit = (payload: BookingFormPayload) => {
    bookingMutation.mutate({
      flightId: flightId as string,
      contact: payload.contact,
      passengers: payload.passengers,
    });
  };

  let content;
  if (flightQuery.isPending && !flightQuery.data) {
    content = <Loader size="sm" />;
  } else if (flightQuery.isError) {
    if (flightQuery.error instanceof FlightNotFoundError) {
      content = (
        <Paper withBorder radius="md" p="xl" data-testid="flight-not-found">
          <Stack gap="sm" align="center">
            <Text fw={600}>Рейс не найден</Text>
            <Text size="sm" c="dimmed">
              Возможно, ссылка устарела или рейс удалён.
            </Text>
            <Button component={Link} to="/" variant="light">
              К поиску рейсов
            </Button>
          </Stack>
        </Paper>
      );
    } else {
      content = (
        <Alert color="red" title="Не удалось загрузить рейс" data-testid="booking-error">
          {flightQuery.error.message}
        </Alert>
      );
    }
  } else if (bookingMutation.isSuccess) {
    content = <BookingSuccessPanel booking={bookingMutation.data} />;
  } else {
    content = (
      <Stack gap="lg">
        <FlightSummary flight={flightQuery.data as Flight} />
        {bookingMutation.isError && (
          <Alert color="red" title="Не удалось оформить бронь" data-testid="booking-error">
            {humanizeBookingError(bookingMutation.error)}
          </Alert>
        )}
        <BookingForm isSubmitting={bookingMutation.isPending} onSubmit={handleSubmit} />
      </Stack>
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Title order={1}>Оформление бронирования</Title>
        {content}
      </Stack>
    </Container>
  );
}
