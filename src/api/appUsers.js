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

/**
 * 更新 AppUsers，呼叫 PUT /api/app-users/{id}
 * @param {string} userId - UUID
 * @param {Object} payload - 欲更新的欄位（例如 { fullName, email, phone }）
 */
export async function updateAppUser(userId, payload) {
  const res = await http.put(`/api/app-users/${encodeURIComponent(userId)}`, payload)
  return normalizeAppUser(res.data)
}

/**
 * 取得 LINE 登入授權網址
 * @returns {Promise<AxiosResponse>} 由後端回傳的包含登入網址的 response
 * 呼叫的路徑應與後端 ApiLineAuthController 的 GetMapping 對應，預設使用 /api/line/login
 */
export function getLineLoginUrl() {
  return http.get('/api/line/login')
}

// upsert-from-line：用 lineUserId/displayName/email 建立或取得 AppUser
export async function upsertFromLine({ lineUserId, displayName, email }) {
  const { data } = await http.post('/api/app-users/upsert-from-line', {
    lineUserId,
    displayName,
    email,
  })
  return data // { userId, name, email, phone, lineUserId }
}

// update：編輯基本資料（依用戶需求加上 withCredentials 與 ngrok header）
export async function updateUserProfile(userId, payload) {
  const { data } = await http.put(`/api/app-users/${userId}`, payload, {
    withCredentials: true,
    headers: { 'ngrok-skip-browser-warning': '1' },
  })
  return data
}

/**
 * 取得特定 AppUser 的詳細資料
 * @param {string} userId
 * @returns {Promise<Object>} user data
 */
export function normalizeAppUser(raw) {
  if (!raw || typeof raw !== 'object') return {}
  let u = raw
  if (u && u.data && typeof u.data === 'object') {
    const inner = u.data
    if (inner && (inner.userId || inner.fullName || inner.full_name || inner.name || inner.displayName || inner.lineDisplayName || inner.line_display_name)) {
      u = inner.data && typeof inner.data === 'object' ? inner.data : inner
    }
  }
  return {
    userId: u.userId || u.id || '',
    fullName: u.fullName || u.full_name || u.name || u.displayName || u.lineDisplayName || u.line_display_name || u.userName || '',
    email: u.email || u.lineEmail || '',
    phone: u.phone || u.mobile || u.tel || u.telephone || '',
    isMember: !!u.isMember,
    isAdmin: !!u.isAdmin,
    lineUserId: u.lineUserId || '',
    lineDisplayName: u.lineDisplayName || u.line_display_name || '',
    linePictureUrl: u.linePictureUrl || '',
    lineEmail: u.lineEmail || '',
    createdAt: u.createdAt || '',
    updatedAt: u.updatedAt || ''
  }
}

export async function getAppUser(userId) {
  const { data } = await http.get(`/api/app-users/${encodeURIComponent(userId)}`)
  return normalizeAppUser(data)
}

// 刪除 AppUser：呼叫 DELETE /api/app-users/{userId}
export async function deleteAppUser(userId) {
  const res = await http.delete(`/api/app-users/${encodeURIComponent(userId)}`)
  return res.data
}
