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
        const hasUserId = !!(user && (user.userId || user.id))
        const memberFlag = hasUserId || !!(user && (user.isMember === true))
        this.isLoggedIn = hasUserId
        try { if (hasUserId) sessionStorage.setItem('fr:session', '1') } catch (e) { /* noop */ }
        // 姓名優先順序：fullName > full_name > name > displayName > lineDisplayName > line_display_name > userName
        const nameVal = user.fullName || user.full_name || user.name || user.displayName || user.lineDisplayName || user.line_display_name || user.userName || ''
        this.userName = nameVal
        this.userEmail = user.email || user.lineEmail || ''
        this.userPhone = user.phone || ''
        this.userId = user.userId || user.id || ''
        try {
            const payload = {
                userId: this.userId,
                userName: this.userName,
                userEmail: this.userEmail,
                userPhone: this.userPhone,
                isMember: memberFlag
            }
            localStorage.setItem('currentUser', JSON.stringify(payload))
            localStorage.setItem('fr:currentUser', JSON.stringify({
                userId: this.userId,
                fullName: this.userName,
                email: this.userEmail,
                phone: this.userPhone,
                isMember: memberFlag
            }))
            try { localStorage.setItem('fr:isMember', memberFlag ? '1' : '0') } catch (e) { /* noop */ }
        } catch (e) {
            console.warn('persist user failed', e)
        }
    },

    // 載入 localStorage 的使用者（啟動時呼叫）
    loadFromStorage() {
        try {
            const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
            if (raw) {
                const u = JSON.parse(raw)
                const sessionLogged = (() => { try { return sessionStorage.getItem('fr:session') === '1' } catch { return false } })()
                this.isLoggedIn = sessionLogged
                this.userId = u.userId || ''
                this.userName = u.userName || u.fullName || u.full_name || u.name || u.displayName || u.lineDisplayName || u.line_display_name || ''
                this.userEmail = u.userEmail || u.email || u.lineEmail || ''
                this.userPhone = u.userPhone || u.phone || ''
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
        try {
            localStorage.removeItem('currentUser')
            localStorage.removeItem('fr:currentUser')
            localStorage.removeItem('fr:isMember')
            sessionStorage.removeItem('fr:session')
            // 清除 sessionStorage 中的草稿（以 caseDraft: 開頭）
            try {
                const keysToRemove = []
                for (let i = 0; i < sessionStorage.length; i++) {
                    const key = sessionStorage.key(i)
                    if (typeof key === 'string' && key.startsWith('caseDraft:')) keysToRemove.push(key)
                }
                keysToRemove.forEach(k => sessionStorage.removeItem(k))
            } catch (se) { /* noop */ }
        } catch (e) { /* noop */ }

    },
})

// try to load user on import
try { authState.loadFromStorage() } catch (e) { /* noop */ }
