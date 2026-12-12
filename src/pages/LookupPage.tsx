import { useRef, useState } from 'react';
import {
  Alert,
  Button,
  Container,
  Input,
  InputWrapper,
  Loader,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useMutation } from '@tanstack/react-query';
import { BookingNotFoundError, cancelBooking, fetchBookingByCode } from '../api/bookings';
import type { Booking } from '../api/types';
import BookingDetails from '../components/BookingDetails';

interface LookupForm {
  code: string;
  lastName: string;
}

const REQUIRED_MESSAGE = 'Обязательное поле';

function validate(form: LookupForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!form.code.trim()) {
    errors.code = REQUIRED_MESSAGE;
  }
  if (!form.lastName.trim()) {
    errors.lastName = REQUIRED_MESSAGE;
  }
  return errors;
}

interface LookupVariables {
  code: string;
  lastName: string;
}

export default function LookupPage() {
  const [form, setForm] = useState<LookupForm>({ code: '', lastName: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [foundBooking, setFoundBooking] = useState<Booking | null>(null);
  // Code of the lookup currently shown; a late cancel response for another
  // booking (user searched again while cancel was in flight) must not win.
  const activeLookupCodeRef = useRef<string | null>(null);

  const lookupMutation = useMutation({
    mutationFn: ({ code, lastName }: LookupVariables) => fetchBookingByCode(code, lastName),
  });
  const cancelMutation = useMutation({
    mutationFn: ({ code, lastName }: LookupVariables) => cancelBooking(code, lastName),
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    const code = form.code.trim().toUpperCase();
    const lastName = form.lastName.trim();
    activeLookupCodeRef.current = code;
    setFoundBooking(null);
    // Drop stale cancel state (error/pending from a previous booking) so it
    // never bleeds into the next card.
    cancelMutation.reset();
    // The server stores booking codes as-is (exact match), so normalize the
    // user input to the uppercase form every code is generated in.
    lookupMutation.mutate({ code, lastName });
  };

  const handleCancel = () => {
    if (!displayedBooking) {
      return;
    }
    cancelMutation.mutate(
      {
        code: displayedBooking.code,
        // The access factor is the last name the successful lookup used, not
        // whatever the form holds now (the user may already be typing a new
        // search; canceling with that name would 404 misleadingly).
        lastName: lookupMutation.variables?.lastName ?? form.lastName.trim(),
      },
      {
        onSuccess: (cancelled) => {
          if (cancelled.code === activeLookupCodeRef.current) {
            setFoundBooking(cancelled);
          }
        },
      },
    );
  };

  // Single source of truth for the card: the lookup result, overridden by the
  // cancel response once it arrives (cancelMutation.onSuccess sets it).
  const displayedBooking =
    foundBooking ?? (lookupMutation.isSuccess ? (lookupMutation.data ?? null) : null);

  let result;
  if (lookupMutation.isPending) {
    result = <Loader size="sm" data-testid="lookup-loading" />;
  } else if (lookupMutation.isError) {
    if (lookupMutation.error instanceof BookingNotFoundError) {
      result = (
        <Text c="dimmed" data-testid="booking-not-found">
          Бронь не найдена. Проверьте код и фамилию пассажира.
        </Text>
      );
    } else {
      result = (
        <Alert color="red" title="Не удалось загрузить бронь">
          {lookupMutation.error.message}
        </Alert>
      );
    }
  } else if (displayedBooking) {
    result = (
      <BookingDetails
        booking={displayedBooking}
        isCancelling={cancelMutation.isPending}
        cancelError={cancelMutation.isError ? humanizeCancelError(cancelMutation.error) : null}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Title order={1}>Мои брони</Title>
        <form data-testid="booking-lookup-form" noValidate onSubmit={handleSubmit}>
          <InputWrapper label="Код бронирования" mb="sm" error={errors.code}>
            <Input
              data-testid="lookup-code"
              value={form.code}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setForm((current) => ({ ...current, code: value }));
              }}
            />
          </InputWrapper>
          <InputWrapper label="Фамилия пассажира" mb="md" error={errors.lastName}>
            <Input
              data-testid="lookup-lastName"
              value={form.lastName}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setForm((current) => ({ ...current, lastName: value }));
              }}
            />
          </InputWrapper>
          <Button
            type="submit"
            data-testid="lookup-submit"
            fullWidth
            loading={lookupMutation.isPending}
          >
            Найти
          </Button>
        </form>
        {result}
      </Stack>
    </Container>
  );
}

function humanizeCancelError(error: Error | null): string {
  // Network failures surface as TypeError across browsers (message text varies).
  if (error instanceof TypeError) {
    return 'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.';
  }
  return error?.message ?? 'Попробуйте ещё раз.';
}
