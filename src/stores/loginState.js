// src/stores/loginState.js
import { reactive } from 'vue'

/**
 * 暫時的登入狀態（LINE 登入尚未串接）
 * 目前僅供 NavbarUser.vue、ProfilePage.vue 顯示使用。
 * 未連接後端，僅為前端假資料。
 */
export const authState = reactive({
    // 是否登入
    isLoggedIn: false,

    // 使用者資料（登入後由後端回傳）
    userName: '',// TODO: 暫時用名稱
    userEmail: '',// TODO: 暫時用信箱
    userPhone: '',// TODO: 暫時用手機


    // 模擬登入／登出（未連線用）
    login(name = '測試使用者') {
        this.isLoggedIn = true
        this.userName = name
    },
    logout() {
        this.isLoggedIn = false
        this.userName = ''
        this.userEmail = ''
        this.userPhone = ''

    },
})
