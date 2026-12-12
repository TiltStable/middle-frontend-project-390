import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The real backend (@hexlet/frontend-flight-booking-server) lives only in
// the server config: app code talks to relative /api paths, so the built
// app works on a single origin (make start, production) without changes.
// For offline UI development the Prism mock is still available via
// `npm run mock` on port 4010 (temporarily point this target there).
const apiProxy = { '/api': 'http://localhost:8080' };

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
});
