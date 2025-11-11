// src/router/index.js
// Vue Router 設定檔
import { createRouter, createWebHistory } from 'vue-router'
import { authState } from '@/stores/loginState.js'

// 匯入各個頁面元件
import HomePage from '@/pages/HomePage.vue'            // 首頁
import ApplyPage from '@/pages/ApplyPage.vue'          // 清運申請主畫面
import LoginStartPage from '@/pages/LoginStartPage.vue'// 登入頁面
import RegisterFormPage from '@/pages/RegisterFormPage.vue' // 註冊頁面
import ProfilePage from '@/pages/ProfilePage.vue'      // 基本資料頁面
import CaseCreatedPage from '@/pages/CaseCreatedPage.vue'   // 案件成立頁面
import CaseQueryPage from '@/pages/CaseQueryPage.vue'  // 案件查詢頁面

// =========================
// 【路由規則設定】
// =========================
// 需要登入的頁面加上 meta.requiresAuth，公開頁不需登入
const routes = [
    { path: '/', name: 'home', component: HomePage },
    // 需要登入的頁面
    { path: '/apply', name: 'apply', component: ApplyPage, meta: { requiresAuth: true } },
    { path: '/applicationpage', name: 'applicationpage', component: ApplyPage, meta: { requiresAuth: true } },
    { path: '/case-created/:id', name: 'case-created', component: CaseCreatedPage, meta: { requiresAuth: true } },
    { path: '/cases', name: 'cases', component: CaseQueryPage, meta: { requiresAuth: true } },
    { path: '/profile', name: 'profile', component: ProfilePage, meta: { requiresAuth: true } },
    // 公開頁
    { path: '/login', name: 'login', component: LoginStartPage },
    { path: '/register', name: 'register', component: RegisterFormPage },
]

// =========================
// 【建立 router 實例】
// =========================
const router = createRouter({
    // 讓 Router 同步 Vite 的 base，無論部署在 '/' 或 '/FurnitureRecycling_Frontend/' 都能運作
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

// =========================
// 【全域導航守衛】
// =========================
// 進入每個路由前都會執行，判斷是否需要登入
router.beforeEach((to, from, next) => {
    // 先從全域狀態判斷是否已登入
    const loggedByStore = !!authState.isLoggedIn
    // 後備：若 store 還沒初始化，改查 localStorage
    let loggedByLocal = false
    try {
        const raw = localStorage.getItem('currentUser')
        const u = raw ? JSON.parse(raw) : null
        loggedByLocal = !!u?.userId
    } catch {
        loggedByLocal = false
    }
    // 綜合判斷是否已登入
    const isAuthed = loggedByStore || loggedByLocal

    // 若目標頁面需要登入但未登入，導向登入頁，並帶上 redirect 參數
    if (to.meta.requiresAuth && !isAuthed) {
        alert('請先登入會員再使用此功能')
        next({ name: 'login', query: { redirect: to.fullPath } })
    } else {
        next()
    }
})

// =========================
// 【導出 router 實例】
// =========================
export default router
