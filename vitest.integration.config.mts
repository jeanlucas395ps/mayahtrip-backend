import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

/** Specs contra Postgres real (`*.integration.spec.ts`). Requer `./up.sh dados`. */
export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.integration.spec.ts'],
    environment: 'node',
    reporters: ['default'],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
