import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // すべての接続を許可
    port: 5173,      // ポートを5173に固定
    strictPort: true, // 5173が使えない時に勝手に5174に上げない
  }
})
