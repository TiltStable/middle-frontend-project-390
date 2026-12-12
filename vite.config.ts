import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The mock (Prism) address lives only in the server config:
// app code talks to relative /api paths, so switching to the real
// backend later needs no code changes. The preview server (used to
// exercise the built app) proxies with the same rule.
const apiProxy = { '/api': 'http://localhost:4010' };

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
