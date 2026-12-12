import { test, expect, type Page } from '@playwright/test';

// 🔴 Only pathname predicates here (lesson of step 3): a '**/api/bookings**'
// glob would also match the Vite dev module /src/api/pages/... or similar
// module URLs containing the segment and kill the app boot with JSON.
function captureBookingPosts(page: Page): Promise<string[]> {
  const bodies: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/bookings') {
      const postData = request.postData();
      if (postData) {
        bodies.push(postData);
      }
    }
  });
  return Promise.resolve(bodies);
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

async function fillValidBooking(page: Page) {
  await page.getByTestId('contact-email').fill('ivan@example.com');
  await page.getByTestId('contact-phone').fill('+79991234567');
  await page.getByTestId('passenger-0-firstName').fill('Иван');
  await page.getByTestId('passenger-0-lastName').fill('Петров');
  await page.getByTestId('passenger-0-dob').fill('1990-05-20');
  await page.getByTestId('passenger-0-document').fill('4509 123456');
}

test('deep link shows the selected flight and the booking form', async ({ page }) => {
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/booking/fl_1');

  await expect(page.getByTestId('booking-flight')).toBeVisible();
  // fl_1 is the first seeded flight (MOW -> LED) on the real server; the
  // flight number depends on server data, so only the route is asserted.
  await expect(page.getByTestId('booking-flight')).toContainText('Москва');
  await expect(page.getByTestId('booking-flight')).toContainText('Санкт-Петербург');
  await expect(page.getByTestId('booking-form')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('empty submit is blocked by client validation without a POST', async ({ page }) => {
  const bookingPosts = await captureBookingPosts(page);
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/booking/fl_1');
  await expect(page.getByTestId('booking-form')).toBeVisible();

  await page.getByTestId('booking-submit').click();

  await expect(page.getByTestId('booking-success')).toHaveCount(0);
  await expect(page.getByTestId('booking-form')).toBeVisible();
  const requiredMessages = await page.getByText('Обязательное поле').count();
  expect(requiredMessages, 'validation messages under fields').toBeGreaterThan(0);
  expect(bookingPosts, 'no POST /api/bookings should leave the page').toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('successful booking shows the confirmation panel with the code', async ({ page }) => {
  const bookingPosts = await captureBookingPosts(page);
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/booking/fl_1');
  await fillValidBooking(page);
  await page.getByTestId('booking-submit').click();

  await expect(page.getByTestId('booking-success')).toBeVisible();
  await expect(page.getByTestId('booking-code')).toHaveText(/^[A-Z0-9]{6}$/);

  expect(bookingPosts).toHaveLength(1);
  const payload = JSON.parse(bookingPosts[0]) as {
    flightId: string;
    contact: { email: string; phone: string };
    passengers: Array<{ firstName: string; lastName: string }>;
  };
  expect(payload.flightId).toBe('fl_1');
  expect(payload.contact.email).toBe('ivan@example.com');
  expect(payload.passengers).toHaveLength(1);
  expect(payload.passengers[0].firstName).toBe('Иван');
  expect(consoleErrors).toEqual([]);
});

test('add-passenger adds fields and both passengers reach the POST', async ({ page }) => {
  const bookingPosts = await captureBookingPosts(page);
  const consoleErrors = await collectConsoleErrors(page);

  await page.goto('/booking/fl_1');
  await fillValidBooking(page);
  await page.getByTestId('add-passenger').click();
  await page.getByTestId('passenger-1-firstName').fill('Анна');
  await page.getByTestId('passenger-1-lastName').fill('Смирнова');
  await page.getByTestId('passenger-1-dob').fill('1985-11-02');
  await page.getByTestId('passenger-1-document').fill('4509 654321');
  await page.getByTestId('booking-submit').click();

  await expect(page.getByTestId('booking-success')).toBeVisible();
  expect(bookingPosts).toHaveLength(1);
  const payload = JSON.parse(bookingPosts[0]) as { passengers: unknown[] };
  expect(payload.passengers).toHaveLength(2);
  expect(consoleErrors).toEqual([]);
});

// No console-clean assertion here: an intercepted 400/503 logs a
// "Failed to load resource" console error by browser design.
test('server validation error shows booking-error without success', async ({ page }) => {
  await page.route(
    (url) => url.pathname === '/api/bookings',
    (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'validation_error', message: 'Укажите контактный email' }),
      }),
  );

  await page.goto('/booking/fl_1');
  await fillValidBooking(page);
  await page.getByTestId('booking-submit').click();

  await expect(page.getByTestId('booking-error')).toBeVisible();
  await expect(page.getByTestId('booking-error')).toContainText('Укажите контактный email');
  await expect(page.getByTestId('booking-success')).toHaveCount(0);
});

test('network failure shows booking-error', async ({ page }) => {
  await page.route(
    (url) => url.pathname === '/api/bookings',
    (route) => route.abort(),
  );

  await page.goto('/booking/fl_1');
  await fillValidBooking(page);
  await page.getByTestId('booking-submit').click();

  await expect(page.getByTestId('booking-error')).toBeVisible();
  await expect(page.getByTestId('booking-error')).toContainText('сервер');
  await expect(page.getByTestId('booking-success')).toHaveCount(0);
});

// The real server answers 404 for unknown flight ids by itself
// (contract behaviour), so no interception is needed here.
test('unknown flight id shows flight-not-found', async ({ page }) => {
  await page.goto('/booking/fl_missing');

  await expect(page.getByTestId('flight-not-found')).toBeVisible();
  await expect(page.getByTestId('booking-form')).toHaveCount(0);
});
