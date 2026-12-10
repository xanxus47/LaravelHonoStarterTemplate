import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'my-app',
    compatibilityDate: '2026-10-06',
    entrypoint: './src/index.ts',
    env: {
      DATABASE_URL: bindings.secret(),
    },
  },
});