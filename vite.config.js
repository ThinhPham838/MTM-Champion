import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' để build chạy được cả khi đặt trong thư mục con.
export default defineConfig({ base: './', plugins: [react()] })
