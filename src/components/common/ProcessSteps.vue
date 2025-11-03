<template>
  <!-- 申辦流程區塊 -->
  <section class="process-wrapper">
    <!-- 標題 -->
    <h2 class="process-title">申辦流程</h2>

    <!-- 流程步驟區塊 -->
    <div class="process-line-wrapper">
      <!-- 藍色橫線，作為步驟的底線 -->
      <div class="process-line"></div>

      <!-- Step 1：登入／註冊 -->
      <div
          class="process-step"
          :class="{ 'step-active': activeStep >= 1 }"
      >
        <div class="step-circle">1</div>
        <div class="step-desc">登入／註冊</div>
      </div>

      <!-- Step 2：清運申請填寫 -->
      <div
          class="process-step"
          :class="{ 'step-active': activeStep >= 2 }"
      >
        <div class="step-circle">2</div>
        <div class="step-desc">清運申請填寫</div>
      </div>

      <!-- Step 3：案件成立 -->
      <div
          class="process-step"
          :class="{ 'step-active': activeStep >= 3 }"
      >
        <div class="step-circle">3</div>
        <div class="step-desc">案件成立</div>
      </div>
    </div>
  </section>
</template>

<script setup>
// 接收父元件傳入的 activeStep，代表目前進行到第幾步（1 / 2 / 3）
defineProps({
  activeStep: {
    type: Number,
    required: true
  }
})
</script>

<style scoped>
/* 申辦流程外層容器 */
.process-wrapper {
  text-align: center;
  margin-bottom: 32px;
}

/* 流程標題 */
.process-title {
  font-size: 32px;
  font-weight: 700;
  color: #000;
  line-height: 1.4;
  margin: 0 0 24px;
  letter-spacing: 0.08em;
}

/* 流程步驟外層容器：放水平線 + 3 個 step */
.process-line-wrapper {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  max-width: 700px;
  margin: 0 auto;
  padding: 0 16px;
}

/* 藍色水平線（在 steps 後面鋪滿） */
.process-line {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  max-width: 520px;
  height: 2px;
  background-color: #0057B8;
  z-index: 0;
}

/* 單一 step（圓圈 + 下面小字） */
.process-step {
  position: relative;
  z-index: 1;
  text-align: center;
  flex: 1;
  max-width: 200px;
}

/* 步驟圓圈樣式 */
.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #0057B8;
  background: #fff;
  color: #0057B8;
  font-size: 20px;
  font-weight: 700;
  line-height: 32px;
  text-align: center;
  margin: 0 auto 8px;
}

/* 有啟用的步驟（目前或已完成） */
.step-active .step-circle {
  background-color: #0057B8;
  color: #fff;
}

/* 步驟文字說明 */
.step-desc {
  font-size: 14px;
  line-height: 1.4;
  color: #0057B8;
  font-weight: 500;
  word-break: keep-all;
  margin-top: 8px;
  white-space: nowrap;
}

/* RWD：平板尺寸 */
@media (max-width: 768px) {
  .process-title {
    font-size: 24px;
  }

  .process-line-wrapper {
    padding: 0 8px;
    max-width: 500px;
  }

  .process-line {
    width: 70%;
  }

  .step-circle {
    width: 32px;
    height: 32px;
    font-size: 18px;
    line-height: 28px;
  }

  .step-desc {
    font-size: 12px;
  }
}

/* RWD：手機尺寸 */
@media (max-width: 480px) {
  .process-title {
    font-size: 20px;
    margin-bottom: 16px;
  }

  .process-line-wrapper {
    max-width: 400px;
  }

  .step-circle {
    width: 28px;
    height: 28px;
    font-size: 16px;
    line-height: 24px;
  }

  .step-desc {
    font-size: 11px;
    white-space: normal;
    word-break: break-word;
  }
}
</style>
