// src/api/stations.js
import http from './http.js'

/**
 * 取得指定站點詳細資料
 * @function fetchStationDetail
 * @param {string} stationId - 站點 ID，例如 "DP001"
 * @returns {Promise<Object>} 回傳站點詳細資料
 * GET /api/stations/{stationId}
 * 回傳格式範例：
 * {
 *   "stationId": "DP001",
 *   "name": "一號定點",
 *   "address": "台中市北區○○路123號",
 *   "amount": 5
 * }
 */
export function fetchStationDetail(stationId) {
    return http.get(`/api/stations/${stationId}`)
}

/**
 * 建立新站點
 * @function createStation
 * @param {Object} stationObj - 站點資料物件
 * @returns {Promise<Object>} 回傳建立後的站點資料
 * POST /api/stations
 */
export function createStation(stationObj) {
    return http.post('/api/stations', stationObj)
}

/**
 * 更新指定站點資料
 * @function updateStation
 * @param {string} stationId - 站點 ID
 * @param {Object} stationObj - 更新後的站點資料
 * @returns {Promise<Object>} 回傳更新後的站點資料
 * PUT /api/stations/{stationId}
 */
export function updateStation(stationId, stationObj) {
    return http.put(`/api/stations/${stationId}`, stationObj)
}

/**
 * 刪除指定站點
 * @function deleteStation
 * @param {string} stationId - 站點 ID
 * @returns {Promise<Object>} 回傳刪除結果
 * DELETE /api/stations/{stationId}
 */
export function deleteStation(stationId) {
    return http.delete(`/api/stations/${stationId}`)
}
