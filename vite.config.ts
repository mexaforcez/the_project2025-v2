import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // ให้เครื่องอื่นใน LAN เปิด http://<ip-เครื่องนี้>:5173 ได้ (ต้องใส่ origin นั้นใน CORS ฝั่ง backend)
  server: {
    host: true,
    port: 5173,
  },
})
