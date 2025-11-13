// src/api/http.js
// =========================
// 全站 API 請求統一管理（axios 實例）
// =========================
// 本檔案建立 axios 實例 http，統一管理 API 請求、預設標頭、逾時、攔截器等
// 其他 api 檔案皆匯入 http 來發送 API 請求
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

// =========================
// 【開發用】請求攔截器：log 出站 payload
// =========================
// 每次發送 API 請求前，log method、url、payload，方便除錯
http.interceptors.request.use(req => {
    try {
        const data = req.data || req.params || null
        console.log('[API Request]', req.method?.toUpperCase(), req.url, data)
    } catch (e) {
        console.warn('log request failed', e)
    }
    return req
}, err => Promise.reject(err))

// =========================
// 【開發用】回應攔截器：log 回應狀態
// =========================
// 每次收到 API 回應時，log url 與狀態碼，方便除錯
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

// =========================
// 導出 http 實例，供全站 API 使用
// =========================
export default http
