// Vue Router 設定檔
import { createRouter, createWebHistory } from 'vue-router'

// 匯入各個頁面元件
import HomePage from '@/pages/HomePage.vue' // 首頁
import ApplyPage from '@/pages/ApplyPage.vue' // 清運申請主畫面
import LoginStartPage from '@/pages/LoginStartPage.vue' // 登入頁面
import RegisterFormPage from '@/pages/RegisterFormPage.vue' // 註冊頁面
import ProfilePage from '@/pages/ProfilePage.vue' // 基本資料頁面
import CaseCreatedPage from '@/pages/CaseCreatedPage.vue' // 案件成立頁面
import CaseQueryPage from '@/pages/CaseQueryPage.vue' // 案件查詢頁面

// 定義路由規則
const routes = [
    // 首頁
    { path: '/', name: 'home', component: HomePage },
    // 清運申請主畫面
    { path: '/apply', name: 'apply', component: ApplyPage },
    // 會員流程（同清運申請主畫面）
    { path: '/applicationpage', name: 'applicationpage', component: ApplyPage },
    // 登入頁面
    { path: '/login', name: 'login', component: LoginStartPage },
    // 註冊頁面
    { path: '/register', name: 'register', component: RegisterFormPage },
    // 基本資料頁面
    { path: '/profile', name: 'profile', component: ProfilePage },
    // 案件成立頁面，動態參數 id
    { path: '/case-created/:id', name: 'case-created', component: CaseCreatedPage },
    // 案件查詢頁面
    { path: '/cases', name: 'cases', component: CaseQueryPage },
]

// 建立 router 實例，使用 HTML5 History 模式
const router = createRouter({
    // Respect Vite's base (import.meta.env.BASE_URL) so the router works
    // whether the app is served at '/' or '/FurnitureRecycling_Frontend/'
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

// 匯出 router 供主程式使用
export default router
