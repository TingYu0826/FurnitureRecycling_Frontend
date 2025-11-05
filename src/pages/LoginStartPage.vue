<template>
  <div class="login-page-layout">
    <main class="login-content">
      <!-- 共用流程條，這頁是 step 1 -->
      <ProcessSteps :activeStep="1" />

      <!-- 頁面主標題 -->
      <h1 class="page-title">會員登入 / 註冊</h1>

      <!-- LINE 登入按鈕（未串接時可用下方表單或測試 userId） -->
      <section class="quick-login-block">
        <div class="quick-label">快速登入</div>
        <button class="line-login-btn" type="button" @click="goLineLogin"><span class="line-btn-text">使用LINE帳號登入／註冊</span></button>
      </section>

      <!-- 表單區塊：姓名 / Email / 電話 -->
      <section class="quick-login-block">
        <div class="quick-label">若 LINE 未串接，請使用下方方式登入（或填入現有 user_id）</div>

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
            <button class="btn-choose-file" type="submit">使用現有帳號登入 / 註冊（查詢並回傳 userId）</button>
          </div>
        </form>

        <!-- 直接使用已知 userId（測試用） -->
        <div style="margin-top:16px; padding:12px; border:1px dashed #ccc; border-radius:6px;">
          <div style="margin-bottom:8px; font-weight:600">測試：直接使用現有 user_id（若你已知 DB 裡的 user_id）</div>
          <div style="display:flex;gap:8px;align-items:center">
            <input class="form-select" v-model="testUserId" placeholder="請貼上 user_id (UUID)" />
            <button class="primary-outline-btn" @click="useUserIdLogin">使用 user_id 登入</button>
          </div>
          <div style="margin-top:8px;color:#666;font-size:13px">（測試用：若為正式環境請用 LINE 或註冊流程）</div>
        </div>
      </section>

      <!-- 底部兩顆操作按鈕 -->
      <div class="action-row" style="margin-top:32px">
        <!-- 返回上一步，觸發 goBack 方法 -->
        <button class="primary-solid-btn" @click="goBack">返回上一步</button>
        <!-- 取消流程並回首頁，觸發 cancelFlow 方法 -->
        <button class="primary-outline-btn" @click="cancelFlow">取消</button>
      </div>
    </main>

    <!-- 浮動元件：回頂部按鈕與 AI 聊天機器人 -->
    <ScrollTopButton />
    <FloatingChatbot />
  </div>
</template>

<script setup>
// 匯入 vue-router 的路由方法
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
// 匯入共用流程條元件
import ProcessSteps from '../components/common/ProcessSteps.vue'
// 匯入回頂部按鈕元件
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
// 匯入 AI 聊天機器人元件
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

// API
import { simpleLogin } from '@/api/appUsers.js'
import { authState } from '../stores/loginState.js'

const router = useRouter()

const form = reactive({ fullName: '', email: '', phone: '' })
const testUserId = ref('')

async function handleLogin() {
  try {
    const user = await simpleLogin(form)
    // user = { userId, fullName, email }
    try { localStorage.setItem('currentUser', JSON.stringify(user)) } catch (e) { console.warn('persist user failed', e) }
    authState.setCurrentUser(user)
    router.push('/apply')
  } catch (err) {
    console.error('simpleLogin 失敗', err)
    alert('登入 / 註冊失敗，請稍後再試（或使用現有 user_id）')
  }
}

async function goLineLogin() {
  // 導向註冊／補填頁面（LINE callback 尚未串接時，使用者仍能在此頁填寫姓名/信箱/電話）
  router.push('/register')
}

function useUserIdLogin() {
  if (!testUserId.value || !testUserId.value.trim()) {
    alert('請輸入 user_id（UUID）')
    return
  }
  const u = { userId: testUserId.value.trim(), fullName: '', email: '' }
  try { localStorage.setItem('currentUser', JSON.stringify(u)) } catch (e) { console.warn('persist user failed', e) }
  authState.setCurrentUser(u)
  router.push('/apply')
}

function goBack() { router.push('/') }
function cancelFlow() { router.push('/') }
</script>

<style scoped>
/* 登入頁外層容器，設定字型、顏色、背景 */
.login-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}

/* 主內容區塊，置中並設定寬度與內距 */
.login-content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 20px 40px;
}

/* 頁面主標題樣式 */
.page-title {
  text-align: center;
  font-size: 48px;
  line-height: 1.3;
  font-weight: 700;
  color: #000;
  margin: 80px 0 80px;
  letter-spacing: 0.1em;
}

/* 快速登入區塊外層 */
.quick-login-block {
  max-width: 600px;
  margin: 0 auto 80px;
}

/* 快速登入標籤文字 */
.quick-label {
  font-size: 20px;
  font-weight: 700;
  color: #000;
  margin-bottom: 12px;
}

/* 表單樣式 */
.login-form {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

/* 表單欄位：橫向排列 */
.form-row-inline {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 16px;
}

/* 表單標籤樣式 */
.form-label {
  flex: 0 0 100px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-right: 16px;
  text-align: right;
}

/* 表單輸入框樣式 */
.form-select {
  flex: 1;
  min-width: 200px;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 10px 12px;
  font-size: 16px;
  color: #333;
  transition: border-color 0.2s ease;
}
.form-select:focus {
  border-color: #1b43a6;
  outline: none;
}

/* 按鈕樣式 */
.btn-choose-file {
  width: 100%;
  background-color: #1b43a6;
  border: none;
  border-radius: 6px;
  padding: 12px 16px;
  color: #fff;
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.btn-choose-file:hover {
  background-color: #163b8a;
}

/* LINE 登入按鈕樣式（恢復原本設計） */
.line-login-btn {
  width: 100%;
  background-color: #30b148;
  border: 1px solid #30b148;
  border-radius: 6px;
  min-height: 50px;
  padding: 10px 16px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.line-login-btn:hover { filter: brightness(1.08); }
.line-btn-text { white-space: nowrap; }

/* 底部操作按鈕區塊，橫向排列 */
.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 64px;
  justify-content: center;
}

/* 實心主色按鈕 */
.primary-solid-btn {
  min-width: 220px;
  background-color: #1b43a6;
  color: #fff;
  border: 1px solid #1b43a6;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  line-height: 50px;
  cursor: pointer;
  transition: filter 0.2s ease;
}

/* 主色外框按鈕 */
.primary-outline-btn {
  min-width: 220px;
  background-color: #fff;
  color: #1b43a6;
  border: 1px solid #1b43a6;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  line-height: 50px;
  cursor: pointer;
  transition: filter 0.2s ease;
}

/* 按鈕 hover 效果 */
.primary-solid-btn:hover,
.primary-outline-btn:hover {
  filter: brightness(1.08);
}

/* 響應式設計：平板尺寸調整 */
@media (max-width: 768px) {
  .login-content {
    padding: 16px 16px 32px;
  }

  .page-title {
    font-size: 32px;
    margin: 40px 0 40px;
  }

  .quick-login-block {
    margin: 0 auto 40px;
  }

  .quick-label {
    font-size: 18px;
  }

  .line-login-btn {
    font-size: 18px;
  }

  .action-row {
    gap: 16px;
    margin-top: 40px;
  }

  .primary-solid-btn,
  .primary-outline-btn {
    min-width: 160px;
    font-size: 15px;
  }
}

/* 響應式設計：手機尺寸調整 */
@media (max-width: 480px) {
  .login-content {
    padding: 12px 12px 24px;
  }

  .page-title {
    font-size: 24px;
    margin: 30px 0 30px;
  }

  .quick-label {
    font-size: 16px;
  }

  .line-login-btn {
    font-size: 16px;
    min-height: 44px;
  }

  .action-row {
    flex-direction: column;
    gap: 12px;
  }

  .primary-solid-btn,
  .primary-outline-btn {
    min-width: 100%;
    font-size: 14px;
    line-height: 44px;
  }
}
</style>
