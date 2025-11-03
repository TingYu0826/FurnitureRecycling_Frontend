<template>
  <!-- 浮動區域，包含客服機器人按鈕 -->
  <div class="floating-area">
    <!-- 客服機器人按鈕，點擊後觸發 openChat 方法 -->
    <button class="chatbot-btn" @click="openChat">
      <!-- 客服機器人圖示 -->
      <img :src="chatBotIcon" alt="客服機器人" class="chatbot-icon" />
    </button>
  </div>
</template>

<script setup>
// 引入客服機器人圖示
import chatBotIcon from '../../assets/homepage/AIChatBot.png'

// 點擊按鈕時觸發，之後可在此打開客服視窗或跳出對話框
function openChat() {
  // 目前先 console，避免报错
  console.log('open chatbot')
}
</script>

<style scoped>
/* 浮動區域樣式，固定在右下角，避開頁尾 */
.floating-area {
  position: fixed;
  right: 4vw; /* 使用 viewport width 單位 */
  bottom: 140px; /* 要避開頁尾區塊 */
  z-index: 1000;
}

/* 客服機器人按鈕樣式 */
.chatbot-btn {
  background: #fff;
  border: 2px solid #0057B8;
  border-radius: 50%;
  width: 64px;
  height: 64px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
/* 按鈕懸停效果 */
.chatbot-btn:hover {
  box-shadow: 0 8px 20px rgba(0,0,0,0.25);
  transform: translateY(-2px);
}

/* 客服機器人圖示樣式 */
.chatbot-icon {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

/* 平板設備 (768px 以下) 響應式樣式 */
@media (max-width: 768px) {
  .floating-area {
    right: 3vw;
    bottom: 120px;
  }

  .chatbot-btn {
    width: 56px;
    height: 56px;
    padding: 6px;
  }

  .chatbot-icon {
    width: 28px;
    height: 28px;
  }
}

/* 手機設備 (480px 以下) 響應式樣式 */
@media (max-width: 480px) {
  .floating-area {
    right: 5vw;
    bottom: 100px;
  }

  .chatbot-btn {
    width: 48px;
    height: 48px;
    padding: 4px;
    border-width: 1px;
  }

  .chatbot-icon {
    width: 24px;
    height: 24px;
  }
}

/* 小手機設備 (360px 以下) 響應式樣式 */
@media (max-width: 360px) {
  .floating-area {
    right: 6vw;
    bottom: 80px;
  }

  .chatbot-btn {
    width: 44px;
    height: 44px;
    padding: 3px;
  }

  .chatbot-icon {
    width: 22px;
    height: 22px;
  }
}
</style>
