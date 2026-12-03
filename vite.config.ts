import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // .pr-prep holds /pr-prep work files, including a worktree of the base branch with its own tests.
    exclude: [...configDefaults.exclude, '.pr-prep/**'],
  },
});
