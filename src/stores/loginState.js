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


    // 模擬登入／登出（未連線用）
    /**
     * 登入方法，設定登入狀態與使用者名稱
     * @param {string} name - 使用者名稱，預設為「測試使用者」
     */
    login(name = '測試使用者') {
        this.isLoggedIn = true // 設定為已登入
        this.userName = name // 設定使用者名稱
    },
    /**
     * 登出方法，重置所有使用者資料
     */
    logout() {
        this.isLoggedIn = false // 設定為未登入
        this.userName = '' // 清空使用者名稱
        this.userEmail = '' // 清空信箱
        this.userPhone = '' // 清空手機

    },
})
