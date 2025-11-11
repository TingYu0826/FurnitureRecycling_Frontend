// src/api/applications.js
// =========================
// 申請單相關 API 串接函式
// =========================
// 本檔案所有函式皆透過 http.js 封裝 axios 發送 API 請求
// 用於前端與後端溝通申請單資料（建立、查詢、批次新增品項等）
import http from './http.js'

/**
 * 建立新的申請單
 * @function createApplication
 * @param {Object} payload - 申請單資料
 * @returns {Promise<Object>} 回傳建立後的申請單資料
 * @description 串接 API：POST /api/applications
 */
export const createApplication = (payload) =>
    http.post('/api/applications', payload).then(res => res.data)

/**
 * 取得全部申請單
 * @function getAllApplications
 * @returns {Promise<Array>} 回傳所有申請單陣列
 * @description 串接 API：GET /api/applications
 */
export const getAllApplications = () =>
    http.get('/api/applications').then(res => res.data)

/**
 * 依 ID 取得單一申請
 * @function getApplicationById
 * @param {string|number} applicationId - 申請單 ID
 * @returns {Promise<Object>} 回傳指定申請單資料
 * @description 串接 API：GET /api/applications/{id}
 */
export const getApplicationById = (applicationId) =>
    http.get(`/api/applications/${applicationId}`).then(res => res.data)

/**
 * 批次新增品項（兩步驟用）
 * @function addApplicationItems
 * @param {string|number} applicationId - 申請單 ID
 * @param {Array} items - 品項資料陣列
 * @returns {Promise<Object>} 回傳新增後的品項資料
 * @description 串接 API：POST /api/applications/{applicationId}/items
 */
export const addApplicationItems = (applicationId, items) =>
    http.post(`/api/applications/${applicationId}/items`, items).then(res => res.data)

/**
 * 取得申請單品項（成立頁面補抓用）
 * @function getApplicationItems
 * @param {string|number} applicationId - 申請單 ID
 * @returns {Promise<Array>} 回傳申請單品項陣列
 * @description 串接 API：GET /api/applications/{applicationId}/items
 */
export const getApplicationItems = (applicationId) =>
    http.get(`/api/applications/${applicationId}/items`).then(res => res.data)