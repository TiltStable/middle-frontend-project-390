import { Alert, Badge, Button, Divider, Group, Paper, Stack, Text } from '@mantine/core';
import type { Booking } from '../api/types';
import { formatDuration, formatPrice, formatTime } from '../lib/format';

interface BookingDetailsProps {
  booking: Booking;
  isCancelling: boolean;
  cancelError: string | null;
  onCancel: () => void;
}

export default function BookingDetails({
  booking,
  isCancelling,
  cancelError,
  onCancel,
}: BookingDetailsProps) {
  const statusLabel = booking.status === 'confirmed' ? 'Подтверждена' : 'Отменена';
  return (
    <Paper withBorder radius="md" p="xl" data-testid="booking-details">
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Text fw={600}>
            Бронь{' '}
            <Text span ff="monospace" data-testid="booking-code">
              {booking.code}
            </Text>
          </Text>
          <Badge
            data-testid="booking-status"
            data-status={booking.status}
            color={booking.status === 'confirmed' ? 'teal' : 'gray'}
            variant="light"
          >
            {statusLabel}
          </Badge>
        </Group>

        <Text fw={600}>
          {booking.flight.airline.name} · {booking.flight.flightNumber}
        </Text>
        <Text size="sm" c="dimmed">
          {booking.flight.origin.name} → {booking.flight.destination.name} ·{' '}
          {formatTime(booking.flight.departureAt)} {formatTime(booking.flight.arrivalAt)} ·{' '}
          {formatDuration(booking.flight.durationMinutes)}
        </Text>

        <Divider />
        <Text fw={600}>Пассажиры</Text>
        {booking.passengers.map((passenger, index) => (
          <Text key={index} size="sm">
            {index + 1}. {passenger.firstName} {passenger.lastName}, дата рождения:{' '}
            {passenger.dateOfBirth}, документ: {passenger.documentNumber}
          </Text>
        ))}

        <Divider />
        <Text size="sm">
          Контакт: {booking.contact.email} · {booking.contact.phone}
        </Text>
        <Text fw={700}>
          Итоговая стоимость: {formatPrice(booking.totalPrice.amount, booking.totalPrice.currency)}
        </Text>

        {cancelError && (
          <Alert color="red" title="Не удалось отменить бронь">
            {cancelError}
          </Alert>
        )}
        {booking.status === 'confirmed' && (
          <Button
            variant="light"
            color="red"
            data-testid="cancel-booking"
            loading={isCancelling}
            onClick={onCancel}
          >
            Отменить бронь
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
