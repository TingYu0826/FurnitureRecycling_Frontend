// src/stores/loginState.js
import { reactive } from 'vue' // 匯入 Vue 的 reactive 方法，用於建立響應式物件

/**
 * 暫時的登入狀態（LINE 登入尚未串接）
 * 目前僅供 NavbarUser.vue、ProfilePage.vue 顯示使用。
 * 未連接後端，僅為前端假資料。
 */
export const authState = reactive({
    // 是否登入（true: 已登入，false: 未登入）
    isLoggedIn: false,

    // 使用者資料（登入後由後端回傳）
    userName: '', // 使用者名稱，暫時用假資料
    userEmail: '', // 使用者信箱，暫時用假資料
    userPhone: '', // 使用者手機，暫時用假資料
    // 使用者 ID（後端登入會回傳，暫時模擬）
    userId: '',

    // 設定目前使用者並儲存到 localStorage
    setCurrentUser(user) {
        this.isLoggedIn = true
        this.userName = user.fullName || user.name || ''
        this.userEmail = user.email || ''
        this.userPhone = user.phone || ''
        this.userId = user.userId || user.id || ''
        try {
            localStorage.setItem('currentUser', JSON.stringify({
                userId: this.userId,
                userName: this.userName,
                userEmail: this.userEmail,
                userPhone: this.userPhone
            }))
        } catch (e) {
            console.warn('persist user failed', e)
        }
    },

    // 載入 localStorage 的使用者（啟動時呼叫）
    loadFromStorage() {
        try {
            const raw = localStorage.getItem('currentUser')
            if (raw) {
                const u = JSON.parse(raw)
                this.isLoggedIn = !!u.userId
                this.userId = u.userId || ''
                this.userName = u.userName || ''
                this.userEmail = u.userEmail || ''
                this.userPhone = u.userPhone || ''
            }
        } catch (e) {
            console.warn('load user failed', e)
        }
    },

    // 登出方法，重置所有使用者資料
    logout() {
        this.isLoggedIn = false // 設定為未登入
        this.userName = '' // 清空使用者名稱
        this.userEmail = '' // 清空信箱
        this.userPhone = '' // 清空手機
        this.userId = '' // 清空使用者 ID
        try { localStorage.removeItem('currentUser') } catch (e) { /* noop */ }

    },
})

// try to load user on import
try { authState.loadFromStorage() } catch (e) { /* noop */ }
