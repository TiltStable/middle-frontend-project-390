import { useEffect, useState } from 'react';
import { Alert, Container, Loader, List, Stack, Text, Title } from '@mantine/core';
import { fetchCities, type City } from '../api/cities';

export default function HomePage() {
  const [cities, setCities] = useState<City[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCities()
      .then(setCities)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <Container size="sm" py="xl">
      <Stack gap="lg">
        <Title order={1}>Поиск рейсов</Title>
        {loading && <Loader size="sm" />}
        {error && (
          <Alert color="red" title="Не удалось загрузить города">
            {error}
          </Alert>
        )}
        {!loading && !error && cities.length === 0 && <Text c="dimmed">Города не найдены</Text>}
        {!loading && !error && cities.length > 0 && (
          <List spacing="xs">
            {cities.map((city) => (
              <List.Item key={city.code}>
                <Text span fw={500}>
                  {city.name}
                </Text>{' '}
                <Text span c="dimmed">
                  ({city.code}, {city.country ?? 'страна не указана'})
                </Text>
              </List.Item>
            ))}
          </List>
        )}
      </Stack>
    </Container>
  );
}
