// src/api/users.js
// =========================
// 會員註冊、登入、App 用戶簡易登入等 API 串接函式
// =========================
// 本檔案所有函式皆透過 http.js 封裝 axios 發送 API 請求
// 用於前端與後端溝通會員資料（註冊、登入、App 用戶登入）
import http from './http'
import { getLineLoginUrl as _getLineLoginUrl } from './appUsers'

/**
 * 註冊新會員
 * @function register
 * @param {Object} payload - 會員資料，格式為 { name, email, phone }
 * @returns {Promise<Object>} 回傳註冊結果
 * @description 串接 API：POST /api/auth/register
 */
export function register(payload) {
  return http.post('/api/auth/register', payload)
}

/**
 * 會員登入
 * @function login
 * @param {Object} payload - 登入資料，格式為 { email, password } 或其他欄位
 * @returns {Promise<Object>} 回傳登入結果
 * @description 串接 API：POST /api/auth/login
 */
export function login(payload) {
  return http.post('/api/auth/login', payload)
}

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

// 轉發 appUsers 的 getLineLoginUrl，方便其他檔案繼續從 '@/api/users' 匯入
export function getLineLoginUrl() {
  return _getLineLoginUrl()
}
