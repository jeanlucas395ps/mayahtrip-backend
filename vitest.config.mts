import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    // Só unidade em `src/**/*.spec.ts`. Postgres real:
    // `npm run test:integration` / `npm run test:e2e` (precisa de `./up.sh dados`).
    include: ['src/**/*.spec.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/*.integration.spec.ts',
      '**/*.e2e.spec.ts',
      // Fuzz superficial: não conta na suite unitária nem na cobertura ≥95%.
      'src/testing/exercitar-modulos.spec.ts',
    ],
    environment: 'node',
    reporters: ['default'],
    testTimeout: 15_000,
    coverage: {
      provider: 'v8',
      // Cobertura de UNIDADE: só o que vive em src (e2e fica em test/ e não conta).
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.spec.ts',
        'src/**/*.integration.spec.ts',
        'src/main.ts',
        // CLI TypeORM (DSN/entities) — não é caminho HTTP de produto.
        'src/data-source.ts',
        // Utilitários dos próprios testes.
        'src/testing/**',
        // SQL/DDL versionado — não é código de aplicação.
        '**/migrations/**',
        '**/*.sql',
        // Wiring declarativo do Nest (providers/imports); validado pelo boot e pelo e2e em test/.
        'src/**/*.module.ts',
        // Adaptadores de persistência com SQL cru contra Postgres real: o contrato é
        // validado por testes de integração/e2e, não por unidade com mocks de query.
        'src/**/infrastructure/persistence/**',
        // Arquivos só de tipos/interfaces (portas) não geram código executável.
        'src/**/*.port.ts',
        'src/**/ports/**',
      ],
      thresholds: {
        statements: 95,
        branches: 95,
        functions: 95,
        lines: 95,
      },
    },
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
