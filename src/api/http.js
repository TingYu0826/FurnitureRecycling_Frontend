// src/api/http.js
// =========================
// 全站 API 請求統一管理（axios 實例）
// =========================
// 本檔案建立 axios 實例 http，統一管理 API 請求、預設標頭、逾時、攔截器等
// 其他 api 檔案皆匯入 http 來發送 API 請求
import axios from 'axios'

export const http = axios.create({
  // 使用單一環境變數 VITE_API_BASE 作為後端根路徑（例如 ngrok URL 或後端主機）
  baseURL: import.meta.env.VITE_API_BASE,
  // 開啟 cookie，以便 /api/auth/line/login 及 callback 等需要 Session 的路由能帶上憑證
  withCredentials: true,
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
