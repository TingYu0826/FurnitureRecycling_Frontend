// src/api/publicLookup.js
import axios from 'axios'

/**
 * 取得放置地點下拉清單
 * 使用者要求：直接使用 axios 並呼叫 /api/stations
 */
export function fetchStations() {
    return axios.get('/api/stations')
}

/**
 * 取得指定日期的可清運時段
 * 保留原本功能，但改用 axios
 */
export function fetchSchedulesByDate(dateStr) {
    return axios.get('/api/schedules', {
        params: {
            date: dateStr
        }
    })
}

// ✅ 新增：抓家具主檔（使用者要求的 endpoint /api/furniture）
export function fetchFurnitureItems() {
    return axios.get('/api/furniture')
}
