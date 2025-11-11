<template>
  <!-- 申辦流程步驟條元件，顯示三個主要步驟，activeStep 由父元件傳入 -->
  <section class="process-wrapper">
    <!-- 標題 -->
    <h2 class="process-title">申辦流程</h2>

    <!-- 步驟條主體，三個步驟，根據 activeStep 高亮顯示 -->
    <div class="process-steps">
      <div class="process-step" :class="{ 'step-active': activeStep >= 1 }">
        <div class="step-circle">1</div>
        <div class="step-desc">登入／註冊</div>
      </div>

      <div class="process-step" :class="{ 'step-active': activeStep >= 2 }">
        <div class="step-circle">2</div>
        <div class="step-desc">清運申請填寫</div>
      </div>

      <div class="process-step" :class="{ 'step-active': activeStep >= 3 }">
        <div class="step-circle">3</div>
        <div class="step-desc">案件成立</div>
      </div>
    </div>
  </section>
</template>

<script setup>
// =========================
// 【Props】父元件傳入目前步驟（activeStep）
// =========================
defineProps({ activeStep: { type: Number, required: true } })
</script>

<style scoped>
/* ========== 外層容器 ========== */
.process-wrapper{ text-align:center; margin-bottom:32px; }
.process-title{ font-size:32px; font-weight:700; margin:0 0 24px; color:#000; letter-spacing:.08em; }

/* ========== 步驟條主體 ========== */
.process-steps{
  /* CSS 變數：圓圈大小、線高、顏色 */
  --circle: 36px;          /* 圓直徑 */
  --line-h: 2px;           /* 線高 */
  --line-color: #0057B8;

  max-width:700px; margin:0 auto; padding:0 16px;
  display:grid; grid-template-columns:repeat(3,1fr); column-gap:0;
  position:relative;
}

/* ========== 單一步驟 ========== */
.process-step{
  position:relative;       /* 讓偽元素定位 */
  text-align:center;
  min-width:0;
  /* 不要在父層設 z-index，避免建立新的堆疊上下文 */
}

/* ========== 步驟間連線 ========== */
.process-step::before,
.process-step::after{
  content:""; position:absolute;
  top: calc(var(--circle) / 2);
  height: var(--line-h);
  background: var(--line-color);
  transform: translateY(-50%);
  z-index: 1;              /* 線在下面 */
}
.process-step::before{ left:0;  width:50%; }
.process-step::after { right:0; width:50%; }

/* 首尾步驟不顯示多餘線段 */
.process-step:first-child::before{ display:none; }
.process-step:last-child::after{  display:none; }

/* ========== 步驟圓圈 ========== */
.step-circle{
  position:relative;
  z-index:2;               /* 圓在上面 */
  width:var(--circle); height:var(--circle);
  border-radius:50%;
  border:2px solid var(--line-color);
  background:#fff; color:var(--line-color);
  line-height: calc(var(--circle) - 4px);
  font-size:20px; font-weight:700;
  margin:0 auto 8px; text-align:center;
}
/* 已完成步驟高亮顯示 */
.step-active .step-circle{ background:var(--line-color); color:#fff; }

/* ========== 步驟說明文字 ========== */
.step-desc{ font-size:14px; color:var(--line-color); font-weight:500; margin-top:8px; white-space:nowrap; }

/* ========== 響應式設計 RWD ========== */
@media (max-width:768px){
  .process-title{ font-size:24px; }
  .process-steps{ --circle:32px; padding:0 8px; }
  .step-desc{ font-size:12px; }
}
@media (max-width:480px){
  .process-title{ font-size:20px; margin-bottom:16px; }
  .process-steps{ --circle:28px; padding:0 8px; }
  .step-desc{ font-size:11px; white-space:normal; word-break:break-word; }
}
</style>
