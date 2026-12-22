import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
 
  plugins: [react()],
  server: {
    host: true,
    hmr: {
      host: "127.0.0.1",
    },
  },
})
