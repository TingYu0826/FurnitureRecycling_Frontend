// src/api/appUsers.js
// =========================
// App 用戶登入/註冊相關 API 串接函式
// =========================
// 本檔案所有函式皆透過 http.js 封裝 axios 發送 API 請求
// 用於前端與後端溝通 app 用戶登入/註冊資料
import http from './http'

/**
 * App 用戶簡易登入或註冊
 * @function simpleLogin
 * @param {Object} payload - 用戶資料，格式為 { fullName, email, phone }
 * @returns {Promise<Object>} 回傳用戶資訊 { userId, fullName, email }
 * @description 串接 API：POST /api/app-users/simple-login
 */
export async function simpleLogin(payload) {
  const res = await http.post('/api/app-users/simple-login', payload)
  return res.data
}
