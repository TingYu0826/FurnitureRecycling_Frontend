<!-- src/components/common/DispatchProgress.vue -->
<template>
  <div class="dispatch-block-inner">
    <!-- 標題列（可關閉，顯示進度標題與圖示） -->
    <div v-if="showHeader" class="dispatch-header">
      <img v-if="iconSrc" :src="iconSrc" alt="" class="dispatch-icon" />
      <span class="dispatch-title">{{ title }}</span>
    </div>

    <div class="dispatch-steps-wrapper">
      <!-- 進度條群組，依 localExpanded 決定顯示/隱藏 -->
      <div class="dispatch-steps" v-show="localExpanded">
        <div v-for="(s, i) in steps" :key="i" class="dispatch-step">
          <!-- 進度條，根據是否完成加上 completed 樣式 -->
          <div class="dispatch-bar" :class="{ completed: isCompleted(s) }"></div>
          <div class="dispatch-label">{{ s }}</div>
        </div>
      </div>

      <!-- 收合/展開按鈕 -->
      <div class="dispatch-collapse-row">
        <button type="button" class="btn-collapse" @click="toggle">
          {{ localExpanded ? '收合 ▲' : '派車進度詳情 ▼' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// =========================
// 【Vue 計算屬性】
// =========================
import { computed } from 'vue'

// =========================
// 【Props】元件參數（父元件傳入，非響應式）
// =========================
const props = defineProps({
  steps: { type: Array, default: () => ['受理通知', '出發', '進行中', '抵達處理'] }, // 所有進度步驟
  completedSteps: { type: Array, default: () => [] }, // 已完成步驟
  expanded: { type: Boolean, default: false },        // v-model:expanded 控制展開/收合
  title: { type: String, default: '派車進度' },       // 標題文字
  iconSrc: { type: String, default: '' },             // 標題圖示
  showHeader: { type: Boolean, default: true }        // 是否顯示標題列
})

// =========================
// 【Emit】事件（v-model 雙向綁定 expanded）
// =========================
const emit = defineEmits(['update:expanded'])

// =========================
// 【Computed】響應式計算屬性，本地展開狀態，支援 v-model:expanded
// =========================
const localExpanded = computed({
  get: () => props.expanded,
  set: v => emit('update:expanded', v)
})

// =========================
// 【JS 方法】切換展開/收合
// =========================
function toggle(){ emit('update:expanded', !props.expanded) }
// =========================
// 【JS 方法】判斷步驟是否已完成
// =========================
function isCompleted(name){ return Array.isArray(props.completedSteps) && props.completedSteps.includes(name) }
</script>

<style scoped>
/* === 基礎與變數 === */
.dispatch-block-inner{
  padding:16px;
  /* 尺寸變數：依斷點覆寫 */
  --bar-w: 70px;        /* 進度條寬 */
  --gap: 24px;          /* 卡片間距 */
  --step-min: 70px;     /* 卡片最小寬 */
  --title-size: 24px;
  --icon-size: 60px;
  --label-size: 14px;
}

/* 標題列（進度標題與圖示） */
.dispatch-header{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;color:#0057B8;margin-bottom:16px;padding-left:0}
.dispatch-icon{width:var(--icon-size);height:var(--icon-size);object-fit:contain}
.dispatch-title{font-size:var(--title-size);font-weight:700;color:#0057B8}

/* 進度區（步驟條與標籤） */
.dispatch-steps-wrapper{display:flex;flex-direction:column;gap:16px}
.dispatch-steps{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--gap)}
.dispatch-step{
  text-align:center;
  min-width:var(--step-min);
  flex:0 0 auto;
}
.dispatch-bar{
  width:var(--bar-w);
  height:8px;
  background-color:#D9D9D9;
  border-radius:4px;
  margin:0 auto 8px;
  transition:background-color .3s ease;
}
.dispatch-bar.completed{background-color:#0057B8}
.dispatch-label{
  font-size:var(--label-size);
  color:#000;
  line-height:1.2;
  overflow-wrap:anywhere;  /* 長詞不撐版 */
}

/* 收合鍵 */
.dispatch-collapse-row{text-align:center}
.btn-collapse{
  background-color:#EFEFEF;border:1px solid #C0C0C0;border-radius:4px;
  padding:6px 12px;font-size:14px;line-height:1.2;color:#000;cursor:pointer
}
/* ===== RWD響應式 ===== */
/* ===== Tablet: 768–1023 ===== */
@media (max-width:1023px){
  .dispatch-block-inner{
    --bar-w: 64px;
    --gap: 16px;
    --step-min: 64px;
    --title-size: 22px;
    --icon-size: 48px;
    --label-size: 13.5px;
  }
  .dispatch-steps{justify-content:center}
}

/* ===== Mobile: ≤767 ===== */
@media (max-width:767px){
  .dispatch-block-inner{
    /* 手機用兩欄，進度條滿寬 */
    --bar-w: 100%;
    --gap: 12px;
    --step-min: 0px;
    --title-size: 18px;
    --icon-size: 36px;
    --label-size: 13px;
  }
  .dispatch-header{margin-bottom:12px}
  .dispatch-steps{
    justify-content:stretch;
    gap:var(--gap);
  }
  .dispatch-step{
    flex:1 1 calc(50% - var(--gap)/2);
    max-width:260px;
    min-width:0;
  }
  .btn-collapse{width:100%;font-size:13px}
}
</style>
