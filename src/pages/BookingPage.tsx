import { Container, Stack, Text, Title } from '@mantine/core';
import { useParams } from 'react-router';

export default function BookingPage() {
  const { flightId } = useParams();
  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Title order={1}>Оформление бронирования</Title>
        <Text c="dimmed">Выбранный рейс: {flightId}</Text>
        <Text>Форма бронирования появится на следующем шаге.</Text>
      </Stack>
    </Container>
  );
}
