import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
  },
  test: {
    include: ['web/src/**/*.test.{js,jsx}'],
    environment: 'node',
  },
});
