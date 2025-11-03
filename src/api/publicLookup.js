// src/api/publicLookup.js
import http from './http.js'

/**
 * 取得放置地點下拉清單
 * @function fetchStations
 * @returns {Promise<Array<{value: string, label: string}>>} 放置地點陣列
 * GET /api/stations
 * 回傳格式範例：
 * [
 *   { "value": "DP001", "label": "一號定點" },
 *   { "value": "DP002", "label": "二號定點" }
 * ]
 */
export function fetchStations() {
    return http.get('/api/stations')
}

/**
 * 取得指定日期的可清運時段
 * @function fetchSchedulesByDate
 * @param {string} dateStr - 指定日期（YYYY-MM-DD）
 * @returns {Promise<Array<{value: string, label: string}>>} 清運時段陣列
 * GET /api/schedules?date=YYYY-MM-DD
 * 回傳格式範例：
 * [
 *   { "value": "2f5d1d4a-....-uuid", "label": "10:30" },
 *   { "value": "7c1a9b0e-....-uuid", "label": "14:00" }
 * ]
 */
export function fetchSchedulesByDate(dateStr) {
    return http.get('/api/schedules', {
        params: {
            date: dateStr
        }
    })
}
