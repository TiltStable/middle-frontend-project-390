import '@mantine/core/styles.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router';
import Layout from './components/Layout';
import BookingPage from './pages/BookingPage';
import HomePage from './pages/HomePage';
import LookupPage from './pages/LookupPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Flights search is user-driven: show errors immediately instead of
      // retrying (default retry would delay the error UI by seconds).
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/booking/:flightId', element: <BookingPage /> },
      { path: '/lookup', element: <LookupPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </MantineProvider>
  </StrictMode>,
);
