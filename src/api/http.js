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

// 開發時記錄每個出站請求的 payload（方便確認 camelCase vs snake_case）
http.interceptors.request.use(req => {
    try {
        const data = req.data || req.params || null
        console.log('[API Request]', req.method?.toUpperCase(), req.url, data)
    } catch (e) {
        console.warn('log request failed', e)
    }
    return req
}, err => Promise.reject(err))

http.interceptors.response.use(res => {
    try {
        console.log('[API Response]', res.config?.url, res.status)
    } catch (e) {
        // noop
    }
    return res
}, err => {
    console.warn('[API Response Error]', err?.config?.url, err?.response?.status)
    return Promise.reject(err)
})

export default http
