import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // the API only accepts requests from this address
    // In development, /api requests are passed on to the Express server
    proxy: { '/api': 'http://localhost:5050' },
  },
});
