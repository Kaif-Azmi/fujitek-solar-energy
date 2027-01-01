import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    // Only integrations import the temporary database. Never inherit the site's URI.
    env: { MONGODB_URI: '' },
    isolate: true,
    coverage: {
      reporter: ['text', 'lcov'],
    },
  },
});
