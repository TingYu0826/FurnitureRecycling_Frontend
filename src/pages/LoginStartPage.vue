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
          <button class="line-login-btn" type="button" @click="goLineLogin">
            <span class="line-btn-text">使用LINE帳號登入／註冊</span>
          </button>
        </section>
      </div>

      <!-- 表單登入區塊（手動輸入資料登入/註冊） -->
      <section class="quick-login-block">
        <div class="quick-label">
          若 LINE 未串接，請使用下方方式登入（或填入現有 user_id）
        </div>

        <!-- 登入/註冊表單，響應式資料綁定 -->
        <form class="login-form" @submit.prevent="handleLogin">
          <div class="form-row-inline">
            <label class="form-label">姓名（建議填寫）</label>
            <input class="form-select" v-model="form.fullName" />
          </div>

          <div class="form-row-inline">
            <label class="form-label">Email</label>
            <input class="form-select" v-model="form.email" type="email" />
          </div>

          <div class="form-row-inline">
            <label class="form-label">電話（建議填寫）</label>
            <input class="form-select" v-model="form.phone" type="tel" />
          </div>

          <div style="margin-top:16px">
            <button class="btn-choose-file" type="submit">
              使用現有帳號登入 / 註冊（查詢並回傳 userId）
            </button>
          </div>
        </form>

        <!-- 測試 userId 直接登入區塊（僅供測試用） -->
        <div class="user-id-login">
          <div class="test-title">測試：直接使用現有 user_id（若你已知 DB 裡的 user_id）</div>
          <div class="test-inline">
            <input class="form-select" v-model="testUserId" placeholder="請貼上 user_id (UUID)" />
            <button class="primary-outline-btn" @click="useUserIdLogin">使用 user_id 登入</button>
          </div>
          <div class="test-note">（測試用：正式環境請用 LINE 或註冊流程）</div>
        </div>
      </section>

      <!-- 操作按鈕區塊 -->
      <div class="action-row">
        <button class="primary-solid-btn" @click="goBack">返回上一步</button>
        <button class="primary-outline-btn" @click="cancelFlow">取消</button>
      </div>
    </main>

    <!-- 回頂按鈕元件 -->
    <ScrollTopButton />
  </div>
</template>

<script setup>
// =========================
// 【Vue 3 Composition API】響應式資料
// =========================
import { reactive, ref } from 'vue'
// =========================
// 【Vue Router】路由工具
// =========================
import { useRouter } from 'vue-router'
// =========================
// 【共用元件】流程條、回頂按鈕
// =========================
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
// =========================
// 【API 匯入】登入/註冊
// =========================
import { simpleLogin } from '@/api/appUsers.js'
import { authState } from '../stores/loginState.js'

// =========================
// 【響應式】表單資料、測試 userId
// =========================
const router = useRouter()
const form = reactive({ fullName: '', email: '', phone: '' }) // 表單資料
const testUserId = ref('') // 測試用 userId

// =========================
// 【方法/事件處理】表單登入/註冊
// =========================
async function handleLogin() {
  try {
    // 【API 串接】呼叫 simpleLogin 進行登入/註冊
    const user = await simpleLogin(form)
    localStorage.setItem('currentUser', JSON.stringify(user))
    authState.setCurrentUser(user)
    router.push('/apply')
  } catch (err) {
    console.error('simpleLogin 失敗', err)
    alert('登入 / 註冊失敗，請稍後再試（或使用現有 user_id）')
  }
}
// =========================
// 【方法/事件處理】LINE 登入
// =========================
function goLineLogin() { router.push('/register') }
// =========================
// 【方法/事件處理】直接用 userId 登入（測試用）
// =========================
function useUserIdLogin() {
  if (!testUserId.value.trim()) return alert('請輸入 user_id（UUID）')
  const u = { userId: testUserId.value.trim(), fullName: '', email: '' }
  localStorage.setItem('currentUser', JSON.stringify(u))
  authState.setCurrentUser(u)
  router.push('/apply')
}
// =========================
// 【方法/事件處理】返回首頁
// =========================
function goBack() { router.push('/') }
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


/* === 表單 === */
.login-form{
  background:#f9f9f9;
  border-radius:8px;
  padding:16px;
  box-shadow:0 4px 8px rgba(0,0,0,.08);
}
.form-row-inline{ display:flex; flex-direction:row; align-items:center; margin-bottom:14px; }
.form-label{ flex:0 0 96px; font-size:16px; font-weight:500; color:#333; margin-right:14px; text-align:right; }
.form-select{ flex:1 1 auto; background:#fff; border:1px solid #ccc; border-radius:4px; padding:10px 12px; font-size:16px; color:#333; }

/* === 按鈕 === */
.line-login-btn{
  width:100%; background:#30b148; border:1px solid #30b148;
  border-radius:6px; min-height:48px; padding:10px 16px;
  display:flex; justify-content:center; align-items:center;
  color:#fff; font-size:18px; font-weight:500;
}
.btn-choose-file{
  width:100%; background:#1b43a6; border:none; border-radius:6px;
  padding:12px 16px; color:#fff; font-size:16px; font-weight:500;
}

/* === 測試 user_id 登入區 === */
.user-id-login {
  margin-top:16px;
  padding:12px;
  border:1px dashed #ccc;
  border-radius:6px;
  background:#fff;
}
.test-title {
  margin-bottom:8px;
  font-weight:600;
}
.test-inline {
  display:flex;
  flex-wrap:wrap;
  gap:8px; /* ✅ 關鍵：按鈕與輸入框間距 */
  align-items:center;
  margin-bottom:8px;
}
.test-note {
  color:#666;
  font-size:13px;
}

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
.primary-solid-btn{ background:#1b43a6; color:#fff; border:1px solid #1b43a6; }
.primary-outline-btn{ background:#fff; color:#1b43a6; border:1px solid #1b43a6; }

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
