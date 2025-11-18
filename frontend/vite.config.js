// frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Rule cũ cho API
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,      
      },
      // <<< THÊM RULE MỚI CHO ẢNH TẠI ĐÂY >>>
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})