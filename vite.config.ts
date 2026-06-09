import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署时通过环境变量设置 base，本地和 Vercel 默认为 /
  base: process.env.VITE_BASE ?? '/',
})
