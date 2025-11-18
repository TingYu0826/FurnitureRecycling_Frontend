// src/utils/upload.js
// 上傳圖片到後端 /api/uploads，回傳 { url, filename }
import http from '@/api/http.js'

/**
 * 將單一檔案上傳到後端並取得公開 URL
 * 後端介面：POST /api/uploads (multipart/form-data, field name = file)
 * 回傳：{ url: string, filename: string }
 */
export async function uploadFile(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await http.post('/api/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  const data = res?.data || {}
  return { url: data.url || '', filename: data.filename || '' }
}

/**
 * 基礎檢查：是否為允許的圖片型別與大小
 * @param {File} file
 * @param {number} [maxSize=5*1024*1024]
 * @returns {boolean}
 */
export function isValidImageFile(file, maxSize = 5 * 1024 * 1024) {
  if (!file) return false
  if (!/^image\/(jpeg|jpg|png)$/i.test(file.type)) return false
  if (file.size > maxSize) return false
  return true
}
