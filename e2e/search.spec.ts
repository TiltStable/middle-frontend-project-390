import { test, expect, type Page } from '@playwright/test';
import type { Flight } from '../src/api/types';

// Collect /api/flights request URLs. StrictMode dedupes network fetches via
// TanStack Query, but asserting with find() keeps it safe regardless.
async function collectFlightRequests(page: Page): Promise<string[]> {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/flights?')) {
      requests.push(request.url());
    }
  });
  return requests;
}

async function collectConsoleErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    errors.push(`Uncaught exception: ${error.message}`);
  });
  return errors;
}

test('shows flights immediately with the default search', async ({ page }) => {
  const flightRequests = await collectFlightRequests(page);
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/');

  await expect(page.getByTestId('flight-results')).toBeVisible();
  await expect(page.getByTestId('flight-result-item').first()).toBeVisible();

  const today = new Date().toISOString().slice(0, 10);
  const matched = flightRequests.find(
    (url) =>
      url.includes('origin=MOW') &&
      url.includes('destination=LED') &&
      url.includes(`date=${today}`) &&
      url.includes('passengers=1'),
  );
  expect(matched, `captured requests:\n${flightRequests.join('\n')}`).toBeTruthy();
  expect(consoleErrors).toEqual([]);
});

test('search submit updates URL, request params and rendered results', async ({ page }) => {
  // Distinct flight for destination=AER proves query params drive the render,
  // not just the wire: a real search for MOW -> AER would return its own data.
  const aerFlight: Flight = {
    id: 'fl_aer_test',
    flightNumber: 'ZZ0001',
    airline: { code: 'ZZ', name: 'Test Air' },
    origin: { code: 'MOW', name: 'Москва' },
    destination: { code: 'AER', name: 'Сочи' },
    departureAt: '2027-07-01T10:00:00Z',
    arrivalAt: '2027-07-01T13:30:00Z',
    durationMinutes: 210,
    price: { amount: 7100, currency: 'RUB' },
    seatsAvailable: 5,
  };
  // Predicate (not a '**/api/flights**' glob): the glob would also match the
  // Vite dev module URL /src/api/flights.ts and feed JSON to the module
  // loader, killing the whole app boot.
  await page.route(
    (url) => url.pathname === '/api/flights',
    async (route) => {
      const url = new URL(route.request().url());
      if (url.searchParams.get('destination') === 'AER') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([aerFlight]),
        });
        return;
      }
      await route.continue();
    },
  );

  await page.goto('/');
  await page.getByTestId('search-destination').selectOption({ label: 'Сочи' });
  await page.getByTestId('search-date').fill('2027-07-01');
  await page.getByTestId('search-passengers').selectOption('2');
  await page.getByTestId('search-submit').click();

  await expect(page).toHaveURL(/destination=AER/);
  await expect(page).toHaveURL(/date=2027-07-01/);
  await expect(page).toHaveURL(/passengers=2/);
  await expect(page.getByTestId('flight-result-item')).toHaveCount(1);
  await expect(page.getByTestId('flight-results')).toContainText('ZZ0001');
  await expect(page.getByTestId('flight-results')).toContainText('Сочи');
});

test('shows loading state while the flights request is in flight', async ({ page }) => {
  await page.route(
    (url) => url.pathname === '/api/flights',
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'fl_delayed',
            flightNumber: 'ZZ0002',
            airline: { code: 'ZZ', name: 'Test Air' },
            origin: { code: 'MOW', name: 'Москва' },
            destination: { code: 'LED', name: 'Санкт-Петербург' },
            departureAt: '2027-07-01T08:00:00Z',
            arrivalAt: '2027-07-01T09:30:00Z',
            durationMinutes: 90,
            price: { amount: 4200, currency: 'RUB' },
            seatsAvailable: 9,
          },
        ]),
      });
    },
  );

  await page.goto('/');
  await expect(page.getByTestId('flights-loading')).toBeVisible();
  await expect(page.getByTestId('flights-loading')).toBeHidden();
  await expect(page.getByTestId('flight-results')).toBeVisible();
});

test('shows empty state when no flights match', async ({ page }) => {
  await page.route(
    (url) => url.pathname === '/api/flights',
    (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
  );

  await page.goto('/');

  await expect(page.getByTestId('flights-empty')).toBeVisible();
  await expect(page.getByTestId('flight-results')).toHaveCount(0);
});

// No console-clean assertion here on purpose: an intercepted 500 response
// logs a "Failed to load resource" console error by browser design.
test('shows error state when the flights request fails', async ({ page }) => {
  await page.route(
    (url) => url.pathname === '/api/flights',
    (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'internal_error', message: 'Сбой поиска рейсов' }),
      }),
  );

  await page.goto('/');

  await expect(page.getByTestId('flights-error')).toBeVisible();
  await expect(page.getByTestId('flights-error')).toContainText('Сбой поиска рейсов');
});

test('book-flight leads to the fixed booking URL and deep link works', async ({ page }) => {
  await page.goto('/');

  const firstBookButton = page.getByTestId('book-flight').first();
  const href = await firstBookButton.getAttribute('href');
  expect(href).toMatch(/^\/booking\/.+/);
  await firstBookButton.click();
  await expect(page).toHaveURL(/\/booking\//);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Оформление бронирования');

  await page.goto('/booking/fl_1');
  await expect(page).toHaveURL(/\/booking\/fl_1/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
