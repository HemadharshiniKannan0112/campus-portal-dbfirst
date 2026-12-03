import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app calls relative URLs such as /api/courses.
// During development Vite forwards them to the ASP.NET Core API (IIS Express by default),
// so no CORS or certificate issues appear in the browser.
// Override the target with:  API_URL=https://localhost:7181 npm run dev
const apiTarget = process.env.API_URL || 'https://localhost:44386';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    strictPort: true,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true, secure: false }
    }
  },
  preview: {
    port: 3001,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true, secure: false }
    }
  }
});
