import { useState } from 'react';
import { Button, Input, InputWrapper, Paper, Stack, Text, Title } from '@mantine/core';
import { MAX_PASSENGERS } from '../lib/searchParams';

interface PassengerForm {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  documentNumber: string;
}

interface ContactForm {
  email: string;
  phone: string;
}

export interface BookingFormPayload {
  contact: ContactForm;
  passengers: PassengerForm[];
}

interface BookingFormProps {
  isSubmitting: boolean;
  onSubmit: (payload: BookingFormPayload) => void;
}

const REQUIRED_MESSAGE = 'Обязательное поле';
const PASSENGER_FIELDS: Array<keyof PassengerForm> = [
  'firstName',
  'lastName',
  'dateOfBirth',
  'documentNumber',
];

const emptyPassenger = (): PassengerForm => ({
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  documentNumber: '',
});

function validate(contact: ContactForm, passengers: PassengerForm[]): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!contact.email.trim()) {
    errors['contact.email'] = REQUIRED_MESSAGE;
  }
  if (!contact.phone.trim()) {
    errors['contact.phone'] = REQUIRED_MESSAGE;
  }
  passengers.forEach((passenger, index) => {
    for (const field of PASSENGER_FIELDS) {
      if (!passenger[field].trim()) {
        errors[`passengers.${index}.${field}`] = REQUIRED_MESSAGE;
      }
    }
  });
  return errors;
}

interface PassengerFieldProps {
  index: number;
  field: keyof PassengerForm;
  // The checklist pins short suffixes: passenger-<i>-dob, passenger-<i>-document.
  testSuffix: string;
  label: string;
  type: 'text' | 'date';
  value: string;
  error?: string;
  onChange: (index: number, field: keyof PassengerForm, value: string) => void;
}

function PassengerField({
  index,
  field,
  testSuffix,
  label,
  type,
  value,
  error,
  onChange,
}: PassengerFieldProps) {
  return (
    <InputWrapper label={label} mb="sm" error={error}>
      <Input
        type={type}
        data-testid={`passenger-${index}-${testSuffix}`}
        value={value}
        onChange={(event) => onChange(index, field, event.currentTarget.value)}
      />
    </InputWrapper>
  );
}

export default function BookingForm({ isSubmitting, onSubmit }: BookingFormProps) {
  const [contact, setContact] = useState<ContactForm>({ email: '', phone: '' });
  const [passengers, setPassengers] = useState<PassengerForm[]>([emptyPassenger()]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handlePassengerChange = (index: number, field: keyof PassengerForm, value: string) => {
    setPassengers((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(contact, passengers);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onSubmit({ contact, passengers });
  };

  const addPassenger = () => {
    if (passengers.length >= MAX_PASSENGERS) {
      return;
    }
    setPassengers((current) => [...current, emptyPassenger()]);
  };

  return (
    <form data-testid="booking-form" noValidate onSubmit={handleSubmit}>
      <Title order={2}>Контактные данные</Title>
      <InputWrapper label="Электронная почта" mb="sm" error={errors['contact.email']}>
        <Input
          type="email"
          data-testid="contact-email"
          value={contact.email}
          onChange={(event) => {
            // Capture the value in the handler: event.currentTarget is nulled
            // after it returns, so reading it inside a state updater crashes.
            const value = event.currentTarget.value;
            setContact((current) => ({ ...current, email: value }));
          }}
        />
      </InputWrapper>
      <InputWrapper label="Телефон" mb="md" error={errors['contact.phone']}>
        <Input
          type="tel"
          data-testid="contact-phone"
          value={contact.phone}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setContact((current) => ({ ...current, phone: value }));
          }}
        />
      </InputWrapper>

      <Title order={2} mt="md">
        Пассажиры
      </Title>
      <Stack gap="md">
        {passengers.map((passenger, index) => (
          <Paper key={index} withBorder radius="md" p="md">
            <Text fw={600} mb="sm">
              Пассажир {index + 1}
            </Text>
            <PassengerField
              index={index}
              field="firstName"
              testSuffix="firstName"
              label="Имя"
              type="text"
              value={passenger.firstName}
              error={errors[`passengers.${index}.firstName`]}
              onChange={handlePassengerChange}
            />
            <PassengerField
              index={index}
              field="lastName"
              testSuffix="lastName"
              label="Фамилия"
              type="text"
              value={passenger.lastName}
              error={errors[`passengers.${index}.lastName`]}
              onChange={handlePassengerChange}
            />
            <PassengerField
              index={index}
              field="dateOfBirth"
              testSuffix="dob"
              label="Дата рождения"
              type="date"
              value={passenger.dateOfBirth}
              error={errors[`passengers.${index}.dateOfBirth`]}
              onChange={handlePassengerChange}
            />
            <PassengerField
              index={index}
              field="documentNumber"
              testSuffix="document"
              label="Номер документа"
              type="text"
              value={passenger.documentNumber}
              error={errors[`passengers.${index}.documentNumber`]}
              onChange={handlePassengerChange}
            />
          </Paper>
        ))}
      </Stack>

      <Button
        variant="light"
        onClick={addPassenger}
        data-testid="add-passenger"
        mt="sm"
        disabled={passengers.length >= MAX_PASSENGERS}
      >
        Добавить пассажира
      </Button>

      <Button type="submit" data-testid="booking-submit" fullWidth mt="md" loading={isSubmitting}>
        Забронировать
      </Button>
    </form>
  );
}
