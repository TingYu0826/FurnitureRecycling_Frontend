<template>
  <!-- 回到頂部按鈕，使用過渡動畫顯示/隱藏 -->
  <Transition name="fade-slide">
    <button
        v-show="isVisible"
        class="top-btn"
        @click="scrollTop"
    >
      <!-- 上箭頭圖示 -->
      <img :src="topIcon" alt="Top" class="top-icon" />
      <!-- 按鈕文字 -->
      <span class="top-label">Top</span>
    </button>
  </Transition>
</template>

<script setup>
// =========================
// 【Vue 3 Composition API】響應式資料/生命週期
// =========================
import { ref, onMounted, onUnmounted } from 'vue'
// =========================
// 【靜態資源】頂部圖示
// =========================
import topIcon from '../../assets/homepage/Up.png'

// =========================
// 【響應式資料】控制按鈕顯示/隱藏
// =========================
const isVisible = ref(false)

// =========================
// 【JS 方法】點擊按鈕時，平滑滾動到頁面頂部
// =========================
function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// =========================
// 【JS 方法】監聽滾動事件，超過 300px 顯示按鈕
// =========================
function handleScroll() {
  // 當滾動超過 300px 時顯示按鈕
  isVisible.value = window.scrollY > 300
}

// =========================
// 【生命週期】元件掛載時註冊滾動事件監聽
// =========================
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})
// =========================
// 【生命週期】元件卸載時移除滾動事件監聽，避免記憶體洩漏
// =========================
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
/* ========== 過渡動畫：淡入淡出並滑動 ========== */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* ========== 回到頂部按鈕樣式 ========== */
.top-btn {
  position: fixed;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  background: #f3f3f3;
  border: none;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 999;
  cursor: pointer;
  transition: all 0.25s ease;
}
/* 滑鼠懸停時，按鈕微微上移 */
.top-btn:hover {
  transform: translateX(-50%) translateY(-3px);
}

/* ========== 上箭頭圖示樣式 ========== */
.top-icon {
  width: 18px;
  height: 18px;
  object-fit: contain;
  filter: brightness(0); /* 如果Up.png本身是黑色就可以拿掉 */
  margin-bottom: 4px;
}

/* ========== 按鈕文字樣式 ========== */
.top-label {
  font-size: 15px;
  color: #000;
  font-weight: 600;
  line-height: 1.2;
}

/* ========== RWD：平板設備 (768px 以下) 按鈕縮小 ========== */
@media (max-width: 768px) {
  .top-btn {
    width: 56px;
    height: 56px;
    bottom: 35px;
  }
  .top-icon {
    width: 16px;
    height: 16px;
    margin-bottom: 3px;
  }
  .top-label {
    font-size: 14px;
  }
}

/* ========== RWD：手機設備 (480px 以下) 按鈕更小 ========== */
@media (max-width: 480px) {
  .top-btn {
    width: 52px;
    height: 52px;
    bottom: 30px;
  }
  .top-icon {
    width: 14px;
    height: 14px;
    margin-bottom: 2px;
  }
  .top-label {
    font-size: 12px;
  }
}

/* ========== RWD：小手機設備 (360px 以下) 最小尺寸 ========== */
@media (max-width: 360px) {
  .top-btn {
    width: 48px;
    height: 48px;
    bottom: 25px;
  }
  .top-icon {
    width: 12px;
    height: 12px;
    margin-bottom: 2px;
  }
  .top-label {
    font-size: 11px;
  }
}
</style>
