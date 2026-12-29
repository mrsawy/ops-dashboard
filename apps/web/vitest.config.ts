import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost:3000/' } },
    include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
    setupFiles: ['src/shared/testing/setup.ts'],
    env: { NEXT_PUBLIC_API_URL: 'http://localhost:3000' },
  },
});
