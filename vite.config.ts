import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // Permite probar la camara QR desde un celular usando tuneles HTTPS (ngrok).
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app'],
  },
});
