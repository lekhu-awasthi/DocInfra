import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      external: [],
      onwarn(warning, warn) {
        if (warning.code === 'DYNAMIC_IMPORT_VARIABLES') {
          return;
        }
        warn(warning);
      }
    }
  },
  server: {
    middlewareMode: false
  },
  logLevel: 'error'
});
