import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // CRITICAL: Allows Docker to pass the connection out to Windows
    port: 3000,      // Maps perfectly to your compose.yaml proxy port
    strictPort: true,
    watch: {
      usePolling: true // Forces Windows file saves to instantly update inside Linux/Docker
    }
  }
})