<template>
  <Transition name="fade-slide">
    <button
      v-show="isVisible"
      class="top-btn"
      @click="scrollTop"
    >
      <img :src="topIcon" alt="Top" class="top-icon" />
      <span class="top-label">Top</span>
    </button>
  </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import topIcon from '../../assets/homepage/Up.png'

const isVisible = ref(false)

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleScroll() {
  // 當滾動超過 300px 時顯示按鈕
  isVisible.value = window.scrollY > 300
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
/* 過渡動畫 */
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
.top-btn:hover {
  transform: translateX(-50%) translateY(-3px);
}

.top-icon {
  width: 18px;
  height: 18px;
  object-fit: contain;
  filter: brightness(0); /* 如果Up.png本身是黑色就可以拿掉 */
  margin-bottom: 4px;
}

.top-label {
  font-size: 15px;
  color: #000;
  font-weight: 600;
  line-height: 1.2;
}

/* 平板設備 (768px 以下) */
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

/* 手機設備 (480px 以下) */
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

/* 小手機設備 (360px 以下) */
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
