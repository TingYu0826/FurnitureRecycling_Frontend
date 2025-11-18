// src/utils/upload.js
// 上傳圖片到後端 /api/uploads，回傳 { url, filename }
import http from '@/api/http.js'
import { supabase } from '@/api/supabaseClient.js'

/**
 * 將單一檔案上傳到後端並取得公開 URL
 * 後端介面：POST /api/uploads (multipart/form-data, field name = file)
 * 回傳：{ url: string, filename: string }
 */
export async function uploadFile(file) {
  // 先嘗試直接上傳到 Supabase Storage
  const bucket = 'recycle-uploads'
  const ext = file.name.split('.').pop()?.toLowerCase() || 'dat'
  const uniqueName = `${Date.now()}_${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}.${ext}`
  try {
    const { data, error } = await supabase.storage.from(bucket).upload(`uploads/${uniqueName}`, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    })
    if (error) throw error
    // 取得公開 URL
    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(data.path)
    return { url: pub.publicUrl, filename: uniqueName }
  } catch (e) {
    console.warn('[upload] Supabase storage 上傳失敗，改用後端 API /api/uploads', e)
    // Fallback 改用原本後端 API
    const form = new FormData()
    form.append('file', file)
    const res = await http.post('/api/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    const d = res?.data || {}
    return { url: d.url || '', filename: d.filename || uniqueName }
  }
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
