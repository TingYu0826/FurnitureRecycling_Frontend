// src/api/http.js
import axios from 'axios'

/**
 * 建立 axios 實例，統一管理 API 請求
 * baseURL: API 伺服器根路徑
 * headers: 預設請求標頭（JSON）
 * timeout: 請求逾時毫秒數
 */
const http = axios.create({
    baseURL: 'http://localhost:8080', // 如果後端不是 8080 請改
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 15000
})

export default http
