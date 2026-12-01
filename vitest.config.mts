import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts', 'test/**/*.spec.ts'],
    environment: 'node',
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      // Cobertura de UNIDADE: só o que vive em src (e2e fica em test/ e não conta).
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.spec.ts',
        'src/**/*.integration.spec.ts',
        'src/main.ts',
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
    },
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
