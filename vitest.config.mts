import path from 'node:path';
import { defineConfig } from 'vitest/config';

const rootDir = import.meta.dirname;

/**
 * Testy obejmują wyłącznie czystą logikę: src/utils/* i schematy Zod.
 * Żaden test nie importuje modułu React Native — dzięki temu nie potrzebujemy
 * jest-expo ani środowiska natywnego i zestaw wykonuje się w ułamku sekundy.
 *
 * Testy UI i end-to-end są świadomie poza zakresem MVP (docs/02-mvp-scope.md).
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    globals: false,
  },
});
