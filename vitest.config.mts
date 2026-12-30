import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // `server-only` throws outside a React Server Components bundle
      'server-only': path('./tests/server-only-stub.ts'),
      '@': path('.'),
    },
  },
  // tsconfig leaves JSX for Next.js to compile; tests need it compiled here
  oxc: { jsx: { runtime: 'automatic' } },
  test: { include: ['tests/**/*.test.ts'] },
});
