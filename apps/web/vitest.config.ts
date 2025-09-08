/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
    css: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@environmental-blackjack/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@environmental-blackjack/game-engine': path.resolve(__dirname, '../../packages/game-engine/src'),
      '@environmental-blackjack/ui': path.resolve(__dirname, '../../packages/ui/src'),
    },
  },
});