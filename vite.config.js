// =========================
// Vite 設定檔 (vite.config.js)
// =========================
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// =========================
// 匯出 Vite 設定
// =========================
export default defineConfig({
    // base：部署子目錄（如 GitHub Pages 需設為 /FurnitureRecycling_Frontend/）
    base: '/FurnitureRecycling_Frontend/',
    // plugins：Vite 外掛，支援 Vue 及 Vue DevTools
    plugins: [
        vue(),
        vueDevTools()
    ],
    // resolve：路徑別名設定，@ 代表 src 目錄
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    // server：開發伺服器設定
    server: {
        port: 5180, // 本地開發伺服器埠號
        proxy: {
            // API 代理，前端請求 /api 會轉發到後端 http://localhost:8080
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true
            }
        }
    }
})
