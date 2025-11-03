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

        <!-- LINE 登入按鈕，點擊觸發 goLineLogin 方法 -->
        <button class="line-login-btn" @click="goLineLogin">
          <span class="line-btn-text">使用LINE帳號登入／註冊</span>
        </button>
      </section>

      <!-- 底部兩顆操作按鈕 -->
      <div class="action-row">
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
import { useRouter } from 'vue-router'
// 匯入共用流程條元件
import ProcessSteps from '../components/common/ProcessSteps.vue'
// 匯入回頂部按鈕元件
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
// 匯入 AI 聊天機器人元件
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

// 取得 router 實例
const router = useRouter()

/** LINE 登入流程：
 * 測試用，直接導向註冊頁（視為登入成功）
 */
function goLineLogin() {
  router.push('/register')
}

/** 返回首頁 */
function goBack() {
  router.push('/')
}

/** 取消流程並回首頁 */
function cancelFlow() {
  router.push('/')
}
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

/* LINE 登入按鈕樣式 */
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

/* 按鈕文字不換行 */
.line-btn-text {
  white-space: nowrap;
}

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
