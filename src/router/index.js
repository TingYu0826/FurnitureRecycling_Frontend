// src/router/index.js
// Vue Router 設定檔
import { createRouter, createWebHistory } from 'vue-router'
import { authState } from '@/stores/loginState.js'
import { getAppUser } from '@/api/appUsers.js'

// 匯入各個頁面元件
import HomePage from '@/pages/HomePage.vue'            // 首頁
import ApplyPage from '@/pages/ApplyPage.vue'          // 清運申請主畫面
import LoginStartPage from '@/pages/LoginStartPage.vue'// 登入頁面
import RegisterFormPage from '@/pages/RegisterFormPage.vue' // 註冊頁面
import ProfilePage from '@/pages/ProfilePage.vue'      // 基本資料頁面
import CaseCreatedPage from '@/pages/CaseCreatedPage.vue'   // 案件成立頁面
import CaseQueryPage from '@/pages/CaseQueryPage.vue'  // 案件查詢頁面
// ★ 這一行：AI 檢測頁面
import AiConsultView from '@/views/AiConsultView.vue'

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
    {
        path: '/ai-consult',
        name: 'AiConsult',
        component: AiConsultView,
        meta: { requiresAuth: false },
    },

    // 移除 /line-callback 路由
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
router.beforeEach(async (to, from, next) => {
    const requiresAuth = to.matched.some(r => r.meta && r.meta.requiresAuth)

    // 公開頁面直接通過
    if (!requiresAuth) return next()

    // ① 已經有登入狀態 → 直接放行
    try {
        if (authState.isLoggedIn || sessionStorage.getItem('fr:session') === '1') {
            return next()
        }
    } catch { /* noop */ }

    // ② 嘗試從 localStorage 回復登入（避免重新整理掉狀態）
    try {
        const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
        if (raw) {
            const u = JSON.parse(raw)
            if (u && u.userId) {
                if (typeof authState.setCurrentUser === 'function') {
                    authState.setCurrentUser(u)
                } else {
                    authState.userId = u.userId
                    authState.userName = u.fullName || u.name || u.displayName || u.userName || ''
                    authState.userEmail = u.email || ''
                    authState.userPhone = u.phone || ''
                }
                authState.isLoggedIn = true
                try { sessionStorage.setItem('fr:session', '1') } catch {}
                return next()
            }
        }
    } catch (e) {
        console.warn('[router] restore from localStorage failed', e)
    }

    // ③ 如果是從 LINE callback 或導轉帶著 ?userId=... 回來 → 視為有效登入
    const queryUserId = to.query && to.query.userId
    if (queryUserId) {
        try {
            let u
            try { u = await getAppUser(queryUserId) } catch { u = { userId: queryUserId, fullName: '' } }
            if (typeof authState.setCurrentUser === 'function') {
                authState.setCurrentUser(u)
            } else {
                authState.userId = u.userId
                authState.userName = u.fullName || ''
                authState.userEmail = u.email || ''
                authState.userPhone = u.phone || ''
                authState.isLoggedIn = true
                try { sessionStorage.setItem('fr:session', '1') } catch {}
            }
            try {
                localStorage.setItem('fr:currentUser', JSON.stringify({ userId: u.userId, fullName: u.fullName || '', email: u.email || '', phone: u.phone || '', isMember: !!u.isMember }))
                localStorage.setItem('fr:isMember', (!!u.isMember).toString())
            } catch {}
        } catch {}
        return next({ path: '/apply', replace: true })
    }

    // ④ 真的就是沒登入 → 擋掉
    alert('請先登入會員再使用此功能')
    return next({ name: 'login', query: { redirect: to.fullPath } })
})

// =========================
// 【導出 router 實例】
// =========================
export default router
