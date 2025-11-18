// src/main.js
// 匯入 Vue createApp 方法，用於建立 Vue 應用程式
import { createApp } from 'vue'
// 匯入根元件 App.vue
import App from './App.vue'
// 匯入路由設定（自 src/router/index.js）
import router from './router'

// 環境變數檢查：若缺少 VITE_API_BASE，於開發時警告
if (!import.meta.env.VITE_API_BASE) {
  console.warn('[ENV] 未設定 VITE_API_BASE，請在 .env.local 加入 VITE_API_BASE=<backend-url>')
}

// 建立 Vue 應用程式，掛載路由，並掛載到 #app 元素
createApp(App)
    .use(router) // 掛載 Vue Router
    .mount('#app') // 掛載到 index.html 的 #app
