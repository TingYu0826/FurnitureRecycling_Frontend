<template>
  <div class="login-page-layout">
    <main class="login-content">
      <!-- 共用流程條元件，顯示目前步驟 -->
      <ProcessSteps class="steps-block" :activeStep="1" />

      <!-- 頁面主標題 -->
      <h1 class="page-title">會員登入 / 註冊</h1>

      <!-- 快速登入區塊（LINE 登入） -->
      <div class="quick-login-wrap">
        <section class="quick-login-block">
          <div class="quick-label">快速登入</div>
          <button class="line-login-btn" type="button" @click="handleLineLogin">
            <span class="line-btn-text">使用LINE帳號登入／註冊</span>
          </button>
        </section>
      </div>

      <!-- 操作按鈕區塊 -->
      <div class="action-row">
        <button class="primary-outline-btn" @click="cancelFlow">取消</button>
        <button class="primary-solid-btn" @click="goHome">返回首頁</button>
      </div>
    </main>

    <!-- 回頂按鈕元件 -->
    <ScrollTopButton />
  </div>
</template>

<script setup>
// =========================
// 【Vue Router】路由工具
// =========================
import { useRouter } from 'vue-router'
// =========================
// 【共用元件】流程條、回頂按鈕
// =========================
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import { authState } from '@/stores/loginState.js'

const router = useRouter()

function getSavedUser() {
  try { return JSON.parse(localStorage.getItem('fr:currentUser') || 'null') } catch { return null }
}

async function goLineLogin() {
  const user = getSavedUser()
  if (user?.userId) {
    // 使用者已註冊並登入，直接前往申請頁
    try { authState.setCurrentUser(user) } catch (e) { /* noop */ }
    router.push('/apply')
    return
  }
  // 正確：使用 VITE_API_BASE，並加上 /api 前綴
  const base = import.meta.env.VITE_API_BASE
  if (!base) {
    alert('尚未設定 VITE_API_BASE')
    return
  }
  // 直接導向後端 LINE 授權起始端點
  window.location.href = `${base}/api/auth/line/login`
}

const handleLineLogin = () => { void goLineLogin() }

// =========================
// 【方法/事件處理】返回首頁
// =========================
function goHome() { router.push('/') }
// =========================
// 【方法/事件處理】取消流程
// =========================
function cancelFlow() { router.push('/') }
</script>

<style scoped>
/* ========== 基礎 ========== */
.login-page-layout,
.login-page-layout * { box-sizing: border-box; }
.login-page-layout img,
.login-page-layout svg { max-width: 100%; height: auto; }

/* ========== 結構 ========== */
.login-page-layout {
  background:#fff;
  font-family:"Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color:#1a1a1a;
  line-height:1.5;
  padding-top:20px;
  overflow-x:hidden;
}

/* 響應式調整頂部間距 */
@media (max-width: 1024px) {
  .login-page-layout { padding-top: 16px; }
}

@media (max-width: 768px) {
  .login-page-layout { padding-top: 12px; }
}

@media (max-width: 480px) {
  .login-page-layout { padding-top: 10px; }
}
.login-content {
  max-width:900px;
  width:100%;
  margin:0 auto;
  padding:0 16px 20px;
}

/* 響應式調整內容區的底部padding */
@media (max-width: 1024px) {
  .login-content { padding-bottom: 16px; }
}

@media (max-width: 768px) {
  .login-content { padding-bottom: 12px; }
}

@media (max-width: 480px) {
  .login-content { padding-bottom: 10px; }
}
.login-content > *:last-child { margin-bottom: 0 !important; }

/* === 流程條與導覽列距離 === */
.steps-block { margin: 0; }
.steps-block:deep(.process-wrapper) { margin-top: 4px; margin-bottom: 8px; }

/* === 標題 === */
.page-title {
  text-align:center;
  font-size:32px;
  font-weight:700;
  color:#000;
  margin:24px 0 22px;
  letter-spacing:.06em;
}

/* === 區塊 === */
.quick-login-block{
  max-width:600px;
  margin:0 auto 26px;
}

/* 響應式調整所有登入區塊的間距 */
@media (max-width: 1200px) {
  .quick-login-block { margin-bottom: 20px; }
}

@media (max-width:1024px){
  .quick-login-block { margin-bottom: 16px; }
}

@media (max-width:768px){
  .quick-login-block { margin-bottom: 12px; }
  .test-inline { flex-direction:column; align-items:stretch; } /* 手機改垂直 */
}

@media (max-width:480px){
  .quick-login-block { margin-bottom: 8px; }
}
.quick-label{ font-size:18px; font-weight:700; color:#000; margin-bottom:10px; }


/* === 按鈕 === */
.line-login-btn{
  width:100%; background:#30b148; border:1px solid #30b148;
  border-radius:6px; min-height:48px; padding:10px 16px;
  display:flex; justify-content:center; align-items:center;
  color:#fff; font-size:18px; font-weight:500;
}
.btn-choose-file{
  width:100%; background: #0057b8; border:none; border-radius:6px;
  padding:12px 16px; color:#fff; font-size:16px; font-weight:500;
}

/* === 測試 user_id 登登入區 === */
/* 已移除測試用 user_id 登入區的樣式 */

/* === 底部操作列 === */
.action-row{
  display:flex; flex-wrap:wrap; gap:14px; margin-top:18px; justify-content:center;
}

/* 響應式調整操作按鈕區的上邊距 */
@media (max-width: 1200px) {
  .action-row { margin-top: 16px; }
}

@media (max-width:1024px){
  .action-row { margin-top: 12px; }
}

@media (max-width:768px){
  .action-row { margin-top: 8px; }
}

@media (max-width:480px){
  .action-row { margin-top: 6px; }
}
.primary-solid-btn,.primary-outline-btn{
  min-width:200px; border-radius:6px; font-size:16px; font-weight:500;
  line-height:46px; cursor:pointer; max-width:100%;
}
.primary-solid-btn{ background: #0057b8; color:#fff; border:1px solid #0057b8; }
.primary-outline-btn{ background:#fff; color: #0057b8; border:1px solid #0057b8; }

/* === ScrollTopButton 固定 === */
.login-page-layout > :last-child {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 1000;
}

/* === 快速登入距離 footer === */
.quick-login-wrap {
  margin-bottom: 0;
}
</style>
