// Vite 設定檔，專案建置與開發伺服器相關設定
import { fileURLToPath, URL } from 'node:url' // Node.js 方法，用於路徑處理

import { defineConfig } from 'vite' // 匯入 Vite 設定方法
import vue from '@vitejs/plugin-vue' // 匯入 Vue 插件，支援 .vue 檔案
import vueDevTools from 'vite-plugin-vue-devtools' // 匯入 Vue DevTools 插件，方便除錯

// https://vite.dev/config/
export default defineConfig({
    // 設定使用的 Vite 插件
    plugins: [
        vue(), // Vue 3 支援
        vueDevTools(), // Vue DevTools 支援
    ],
    // 路徑別名設定，@ 代表 src 資料夾
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)) // 讓 @ 可用於 import src 下檔案
        },
    },

    // 開發伺服器設定
    server: {
        port: 5173, // 本地開發伺服器埠號
        proxy: {
            // 只要請求以 /api 開頭，就代理到後端
            '/api': {
                target: 'http://localhost:8080', // 後端 API 伺服器
                changeOrigin: true // 允許跨來源
            }
        }
    }
})
