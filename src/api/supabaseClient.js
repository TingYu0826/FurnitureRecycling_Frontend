// src/api/supabaseClient.js
// =========================
// Supabase 連線客戶端設定
// =========================
// 本檔案用於建立 Supabase client，供全站資料庫操作使用
// 需於 .env 設定 VITE_SUPABASE_URL、VITE_SUPABASE_ANON_KEY
import { createClient } from '@supabase/supabase-js'

// =========================
// 讀取 .env 檔案中的 Supabase 連線資訊
// =========================
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// =========================
// 檢查環境變數是否正確設定，否則顯示錯誤提示
// =========================
if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Supabase 環境變數未設定：請確認 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
}

// =========================
// 建立並導出 Supabase client 實例，供全站使用
// =========================
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
