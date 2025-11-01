import { createRouter, createWebHistory } from 'vue-router'

// 頁面 import
import HomePage from './pages/HomePage.vue'
import ApplyPage from './pages/ApplyPage.vue'
import CaseCreatedPage from './pages/CaseCreatedPage.vue'
import CaseQueryPage from './pages/CaseQueryPage.vue'
import LoginStartPage from './pages/LoginStartPage.vue'
// import LoginLinePage from './pages/LoginLinePage.vue' // 暫時不用
import RegisterFormPage from './pages/RegisterFormPage.vue'
import ProfilePage from './pages/ProfilePage.vue'

const routes = [
    // 首頁
    { path: '/', component: HomePage },

    // 清運申請主畫面（Step 2 那個畫面）
    { path: '/apply', component: ApplyPage },

    // 案件成立頁面（Step 3）
    { path: '/case-created', component: CaseCreatedPage },

    // 會員流程 (登入 / 註冊 / 個資)
    { path: '/applicationpage', component: LoginStartPage },
    { path: '/applicationpage/line', component: ApplyPage }, // TODO: 之後換成 LoginLinePage
    { path: '/register', component: RegisterFormPage }, // 原本是 /register/form

    // 會員中心（顯示/編輯會員資料、刪除帳號）
    { path: '/profile', component: ProfilePage },

    // 其他預留頁面
    { path: '/applicationpage/line/consent', component: ApplyPage }, // 之後換你的同意條款頁
    { path: '/apply/form', component: ApplyPage },         // 之後可獨立申請表單頁
    { path: '/cases', component: CaseQueryPage },          // 案件查詢頁面
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior() {
        return { top: 0 }
    },
})

export default router
