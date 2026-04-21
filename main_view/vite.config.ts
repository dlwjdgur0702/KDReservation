import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  define: {
    global: 'globalThis',
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://hit3reservation.mooo.com', // 백엔드 서버 포트가 8080인지 확인하세요!
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
