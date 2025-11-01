<template>
  <div class="login-page-layout">
    <main class="login-content">
      <!-- 共用流程條，這頁是 step 1 -->
      <ProcessSteps :activeStep="1" />

      <!-- 頁面主標題 -->
      <h1 class="page-title">會員登入</h1>

      <!-- 快速登入區塊 -->
      <section class="quick-login-block">
        <div class="quick-label">快速登入</div>

        <button class="line-login-btn" @click="goLineLogin">
          <span class="line-btn-text">使用LINE帳號登入／註冊</span>
        </button>
      </section>

      <!-- 底部兩顆按鈕 -->
      <div class="action-row">
        <button class="primary-solid-btn" @click="goBack">返回上一步</button>
        <button class="primary-outline-btn" @click="cancelFlow">取消</button>
      </div>
    </main>

    <!-- 浮動元件 -->
    <ScrollTopButton />
    <FloatingChatbot />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

const router = useRouter()

/** 測試流程：
 * 直接當作 LINE 登入成功，帶去填寫會員資料頁
 */
function goLineLogin() {
  router.push('/register')
}

/** 返回首頁 */
function goBack() {
  router.push('/')
}

/** 取消並回首頁 */
function cancelFlow() {
  router.push('/')
}
</script>

<style scoped>
.login-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}

/* 主內容：App.vue 已經有 Navbar fixed，因此不再需要特別 padding-top */
.login-content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 20px 40px;
}

/* ========== 頁面標題「會員登入」 ========== */
.page-title {
  text-align: center;
  font-size: 48px;
  line-height: 1.3;
  font-weight: 700;
  color: #000;
  margin: 80px 0 80px;
  letter-spacing: 0.1em;
}

/* ========== 快速登入區塊 + LINE按鈕 ========== */
.quick-login-block {
  max-width: 600px;
  margin: 0 auto 80px;
}

.quick-label {
  font-size: 20px;
  font-weight: 700;
  color: #000;
  margin-bottom: 12px;
}

/* 綠色 LINE 按鈕 */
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
.line-login-btn:hover {
  filter: brightness(1.08);
}

.line-btn-text {
  white-space: nowrap;
}

/* ========== 底部兩顆按鈕 ========== */
.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 64px;
  justify-content: center;
}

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

.primary-solid-btn:hover,
.primary-outline-btn:hover {
  filter: brightness(1.08);
}

/* ===== 響應式設計 ===== */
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
