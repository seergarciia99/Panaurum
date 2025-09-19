import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",  // Acepta conexiones externas
    port: 5173,       // Puerto interno del contenedor
    strictPort: true,
    cors: true,
    hmr: {
      protocol: "wss",          // Usa WebSocket seguro (si usas HTTPS)
      host: "daw2b4.iesmontenaranco.com",
      port: 80,                 // El puerto público donde se expone la app
      clientPort: 80,           // Puerto donde el cliente intentará conectar
    },
    allowedHosts: ["daw2b4.iesmontenaranco.com"], // Permite este host
  }
});
