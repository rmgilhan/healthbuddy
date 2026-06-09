import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // ── ADD THIS SERVER BLOCK TO EXPOSE TO AWS EC2 NETWORK ───────────────────
  server: {
    host: true,  // Binds Vite to 0.0.0.0 so external browsers can connect
    port: 5173   // Locks your frontend port to 5173 cleanly
  },
  // ─────────────────────────────────────────────────────────────────────────

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
