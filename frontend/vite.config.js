import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keep the existing REACT_APP_BACKEND_URL variable name so deployments don't
  // need new settings. Only variables with these prefixes reach the browser.
  envPrefix: ['VITE_', 'REACT_APP_'],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  build: {
    // Same output folder as Create React App, so hosting config keeps working.
    outDir: 'build',
  },
});
