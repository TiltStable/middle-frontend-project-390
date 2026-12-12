import { test, expect, type Page } from '@playwright/test';
import type { Booking } from '../src/api/types';

// The real server persists bookings in memory, so every test creates its own
// booking via the API first (valid email required: server-side z.email()).
async function createBookingViaApi(page: Page, passengerLastName = 'Петров'): Promise<Booking> {
  const response = await page.request.post('/api/bookings', {
    data: {
      flightId: 'fl_1',
      contact: { email: 'ivan@example.com', phone: '+79991234567' },
      passengers: [
        {
          firstName: 'Иван',
          lastName: passengerLastName,
          dateOfBirth: '1990-05-20',
          documentNumber: '4509 123456',
        },
      ],
    },
  });
  expect(response.status()).toBe(201);
  return (await response.json()) as Booking;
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

async function fillLookup(page: Page, code: string, lastName: string) {
  await page.getByTestId('lookup-code').fill(code);
  await page.getByTestId('lookup-lastName').fill(lastName);
  await page.getByTestId('lookup-submit').click();
}

test('nav-lookup leads to the lookup screen from the home page', async ({ page }) => {
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/');
  await page.getByTestId('nav-lookup').click();

  await expect(page).toHaveURL(/\/lookup$/);
  await expect(page.getByTestId('booking-lookup-form')).toBeVisible();
  // Nav lives on /lookup too (pathless layout route).
  await expect(page.getByTestId('nav-lookup')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('lookup finds a booking by code and passenger last name', async ({ page }) => {
  const consoleErrors = await collectConsoleErrors(page);
  const booking = await createBookingViaApi(page, 'Петров');

  await page.goto('/lookup');
  // Lowercase input on purpose: the app normalizes codes to uppercase.
  await fillLookup(page, booking.code.toLowerCase(), 'Петров');

  await expect(page.getByTestId('booking-details')).toBeVisible();
  await expect(page.getByTestId('booking-code')).toHaveText(booking.code);
  await expect(page.getByTestId('booking-status')).toHaveAttribute('data-status', 'confirmed');
  await expect(page.getByTestId('booking-details')).toContainText('Иван');
  await expect(page.getByTestId('booking-details')).toContainText('Петров');
  expect(consoleErrors).toEqual([]);
});

// No console-clean assertion: a real 404 response logs a
// "Failed to load resource" console error by browser design.
test('wrong last name shows booking-not-found', async ({ page }) => {
  const booking = await createBookingViaApi(page, 'Петров');

  await page.goto('/lookup');
  await fillLookup(page, booking.code, 'Неверов');

  await expect(page.getByTestId('booking-not-found')).toBeVisible();
  await expect(page.getByTestId('booking-details')).toHaveCount(0);
});

test('wrong code shows booking-not-found', async ({ page }) => {
  await createBookingViaApi(page, 'Петров');

  await page.goto('/lookup');
  await fillLookup(page, 'ZZZZZZ', 'Петров');

  await expect(page.getByTestId('booking-not-found')).toBeVisible();
  await expect(page.getByTestId('booking-details')).toHaveCount(0);
});

test('cancel button hides after cancelling and the booking is really cancelled', async ({
  page,
}) => {
  const booking = await createBookingViaApi(page, 'Петров');

  await page.goto('/lookup');
  await fillLookup(page, booking.code, 'Петров');
  await expect(page.getByTestId('booking-details')).toBeVisible();

  await page.getByTestId('cancel-booking').click();

  await expect(page.getByTestId('booking-status')).toHaveAttribute('data-status', 'cancelled');
  await expect(page.getByTestId('cancel-booking')).toHaveCount(0);

  // Real persistence: the server keeps the cancelled status.
  const apiResponse = await page.request.get(`/api/bookings/${booking.code}?lastName=Петров`);
  expect(apiResponse.status()).toBe(200);
  const stored = (await apiResponse.json()) as Booking;
  expect(stored.status).toBe('cancelled');
});

test('a booking cancelled via API shows cancelled status without the button', async ({ page }) => {
  const booking = await createBookingViaApi(page, 'Петров');
  const cancelResponse = await page.request.post(`/api/bookings/${booking.code}/cancel`, {
    data: { lastName: 'Петров' },
  });
  expect(cancelResponse.status()).toBe(200);

  await page.goto('/lookup');
  await fillLookup(page, booking.code, 'Петров');

  await expect(page.getByTestId('booking-status')).toHaveAttribute('data-status', 'cancelled');
  await expect(page.getByTestId('cancel-booking')).toHaveCount(0);
});

// Regression for the cancel/lookup race: while the cancel response for A is
// still in flight, a lookup for B must win the card (not the late cancel).
test('lookup right after cancel click shows the new booking, not the late cancel', async ({
  page,
}) => {
  const bookingA = await createBookingViaApi(page, 'Петров');
  const bookingB = await createBookingViaApi(page, 'Смирнова');

  await page.route(
    (url) => url.pathname === `/api/bookings/${bookingA.code}/cancel`,
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...bookingA, status: 'cancelled' }),
      });
    },
  );

  await page.goto('/lookup');
  await fillLookup(page, bookingA.code, 'Петров');
  await expect(page.getByTestId('booking-details')).toBeVisible();
  await page.getByTestId('cancel-booking').click();

  // Immediately search for B while the cancel response is still pending.
  await fillLookup(page, bookingB.code, 'Смирнова');

  await expect(page.getByTestId('booking-details')).toBeVisible();
  await expect(page.getByTestId('booking-code')).toHaveText(bookingB.code);
  await expect(page.getByTestId('booking-status')).toHaveAttribute('data-status', 'confirmed');
  await expect(page.getByTestId('cancel-booking')).toBeVisible();
  await expect(page.getByTestId('booking-details')).toContainText('Смирнова');
});

// Regression: cancel must use the last name of the successful lookup, not
// whatever the form holds now (the user may already be typing a new search).
test('cancel works after the user edited the form fields', async ({ page }) => {
  const booking = await createBookingViaApi(page, 'Петров');

  await page.goto('/lookup');
  await fillLookup(page, booking.code, 'Петров');
  await expect(page.getByTestId('booking-details')).toBeVisible();

  await page.getByTestId('lookup-lastName').fill('Неверов');
  await page.getByTestId('cancel-booking').click();

  await expect(page.getByTestId('booking-status')).toHaveAttribute('data-status', 'cancelled');
  await expect(page.getByTestId('booking-details')).not.toContainText('Бронь не найдена');
});

test('empty submit is blocked by client validation without a GET', async ({ page }) => {
  const lookupRequests: string[] = [];
  page.on('request', (request) => {
    if (
      request.method() === 'GET' &&
      new URL(request.url()).pathname.startsWith('/api/bookings/')
    ) {
      lookupRequests.push(request.url());
    }
  });
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/lookup');
  await page.getByTestId('lookup-submit').click();

  await expect(page.getByTestId('booking-lookup-form')).toBeVisible();
  const requiredMessages = await page.getByText('Обязательное поле').count();
  expect(requiredMessages, 'validation messages under fields').toBeGreaterThan(0);
  expect(lookupRequests, 'no lookup GET should leave the page').toEqual([]);
  expect(consoleErrors).toEqual([]);
});
