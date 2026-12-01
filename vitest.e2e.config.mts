import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Specs e2e em test/**/*.e2e.spec.ts contra Postgres real. Requer ./up.sh dados.
export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e.spec.ts'],
    environment: 'node',
    reporters: ['default'],
    testTimeout: 60_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
