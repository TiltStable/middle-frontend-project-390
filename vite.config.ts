import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The mock (Prism) address lives only in the dev server config:
    // app code talks to relative /api paths, so switching to the real
    // backend later needs no code changes.
    proxy: {
      '/api': 'http://localhost:4010',
    },
  },
});
