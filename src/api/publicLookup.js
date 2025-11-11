// src/api/publicLookup.js
// =========================
// 公用下拉選單/查詢相關 API 串接函式
// =========================
// 本檔案所有函式皆直接使用 axios 發送 API 請求
// 用於前端取得地點、時段、家具主檔等下拉資料
import axios from 'axios'

/**
 * 取得放置地點下拉清單
 * @function fetchStations
 * @returns {Promise<Array>} 回傳地點陣列
 * @description 串接 API：GET /api/stations
 */
export function fetchStations() {
    return axios.get('/api/stations')
}

/**
 * 取得指定日期的可清運時段
 * @function fetchSchedulesByDate
 * @param {string} dateStr - 指定日期（格式 yyyy-MM-dd）
 * @returns {Promise<Array>} 回傳時段陣列
 * @description 串接 API：GET /api/schedules?date=yyyy-MM-dd
 */
export function fetchSchedulesByDate(dateStr) {
    return axios.get('/api/schedules', {
        params: {
            date: dateStr
        }
    })
}

/**
 * 取得家具主檔（家具下拉選單）
 * @function fetchFurnitureItems
 * @returns {Promise<Array>} 回傳家具主檔陣列
 * @description 串接 API：GET /api/furniture
 */
export function fetchFurnitureItems() {
    return axios.get('/api/furniture')
}
