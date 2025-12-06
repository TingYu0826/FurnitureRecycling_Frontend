<template>
  <!-- 導覽列區塊，訪客（未登入）專用 -->
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左邊：只放 LOGO -->
      <div class="brand-group">
        <!-- 左邊 LOGO 與標題，點擊回首頁 -->
        <RouterLink to="/" class="logo-link">
          <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
          <span class="logo-text">家具回收通</span>
        </RouterLink>
      </div>

      <!-- 右邊：AI 檢測按鈕 + 登入（桌機） + 漢堡（手機） -->
      <div class="right-group">
        <!-- AI 檢測按鈕：桌機與手機都顯示，不放進漢堡 -->
        <RouterLink
            :to="{ name: 'AiConsult' }"
            class="ai-consult-link"
            @click="closeMenu"
        >
          AI檢測可回收家具類型
        </RouterLink>

        <!-- 桌機版登入按鈕 -->
        <nav class="menu desktop-only">
          <RouterLink to="/login" class="menu-link login-pill">
            登入 ｜ 註冊
          </RouterLink>
        </nav>

        <!-- 手機版漢堡按鈕（只在手機顯示） -->
        <button
            class="hamburger mobile-only"
            @click="toggleMenu"
            :class="{ active: isMenuOpen }"
            aria-label="開啟選單"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <!-- 下方分隔線 -->
    <div class="divider-line"></div>

    <!-- 手機版全螢幕浮層選單（右側側邊欄） -->
    <transition name="fade-menu">
      <div
          v-if="isMenuOpen"
          class="mobile-menu-overlay"
          @click.self="closeMenu"
      >
        <div class="mobile-menu-panel">
          <!-- 上方關閉按鈕（純文字 X，無漢堡動畫） -->
          <button
              class="mobile-close-btn"
              @click="closeMenu"
              aria-label="關閉選單"
          >
            ✕
          </button>

          <!-- 內容區 -->
          <div class="mobile-menu-content">
            <div class="mobile-title-row">
              <span class="mobile-logo-text">家具回收通</span>
            </div>

            <!-- 手機版登入按鈕 -->
            <RouterLink
                to="/login"
                class="mobile-login-btn"
                @click="closeMenu"
            >
              登入 / 註冊會員
            </RouterLink>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
// =========================
// Vue Router
// =========================
import { RouterLink } from 'vue-router'

// =========================
// Vue 3 Composition API
// =========================
import { ref, watch, onBeforeUnmount } from 'vue'

// 手機選單是否開啟
const isMenuOpen = ref(false)

// 切換選單展開/收合
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

// 關閉選單
const closeMenu = () => {
  isMenuOpen.value = false
}

// 手機選單打開時鎖住 body 捲動
watch(isMenuOpen, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// 元件卸載時還原 body
onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<style scoped>
/* ========== 導覽列外層區塊 ========== */
.navbar-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #fff;
  z-index: 1000;
  font-family: 'Noto Sans TC', sans-serif;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

/* ========== 主要導覽列內容 ========== */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

/* 左側品牌群組：Logo */
.brand-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 右側：AI 按鈕 + 登入 + 漢堡 */
.right-group {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 左側 LOGO 區（品牌） */
.logo-link {
  display: flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  white-space: nowrap;
}
.logo-img {
  width: 42px;
  height: auto;
}
.logo-text {
  font-size: 32px;
  font-weight: 700;
  color: #0057b8;
  line-height: 1.2;
}

/* AI 檢測按鈕（不放進漢堡） */
.ai-consult-link {
  font-size: 14px;
  font-weight: 600;
  color: #e67a00;
  text-decoration: none;
  padding: 6px 10px;
  border: 1px solid #e67a00;
  border-radius: 6px;
  white-space: nowrap;
}
.ai-consult-link:hover {
  background: #e67a00;
  color: #fff;
}

/* 右側登入選單（桌機） */
.menu {
  display: flex;
  gap: 32px;
  font-size: 22px;
  font-weight: 600;
}
.menu-link {
  color: #0057b8;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
}
.login-pill {
  background: #0057b8;
  color: #fff;
  border: 1px solid #0057b8;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: 600;
}
.login-pill:hover {
  filter: brightness(0.95);
}

/* 漢堡按鈕（預設桌機隱藏） */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 24px;
  height: 20px;
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
}
.hamburger span {
  display: block;
  width: 100%;
  height: 2px;
  background: #0057b8;
  border-radius: 2px;
  transition: opacity 0.25s ease;
}

/* 分隔線 */
.divider-line {
  border-top: 1px solid #1a1a1a20;
  margin: 16px 20px 0;
  height: 0;
}

/* ========== 手機全螢幕浮層選單（右側側邊欄） ========== */
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1100;
  display: flex;
  justify-content: flex-end;
}

/* 浮層主面板 */
.mobile-menu-panel {
  width: 100%;
  max-width: 420px;
  height: 100%;
  background: #ffffff;
  padding: 20px 24px 32px;
  box-shadow: -2px 0 12px rgba(0, 0, 0, 0.15);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;
  animation: slide-in 0.25s ease-out;
}

/* 關閉按鈕（右上角 X） */
.mobile-close-btn {
  position: absolute;
  top: 16px;
  right: 20px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #0057b8;
  font-size: 22px;
  cursor: pointer;
}

/* 內容佈局 */
.mobile-menu-content {
  margin-top: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 上方標題列 */
.mobile-title-row {
  margin-top: 20px;
}
.mobile-logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #0057b8;
}

/* 手機版登入按鈕 */
.mobile-login-btn {
  display: block;
  width: 100%;
  max-width: 260px;
  margin: 24px auto 0;
  text-align: center;
  padding: 10px 16px;
  border-radius: 8px;
  background: #0057b8;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
}
.mobile-login-btn:hover {
  filter: brightness(0.95);
}

/* 浮層淡入動畫 */
.fade-menu-enter-active,
.fade-menu-leave-active {
  transition: opacity 0.18s ease;
}
.fade-menu-enter-from,
.fade-menu-leave-to {
  opacity: 0;
}

/* 面板滑入動畫 */
@keyframes slide-in {
  from {
    transform: translateX(40px);
    opacity: 0.9;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* ========== RWD：桌機/手機切換 ========== */
.desktop-only {
  display: flex;
}
.mobile-only {
  display: none;
}

@media (max-width: 768px) {
  .navbar {
    padding: 12px 16px 0;
    gap: 8px;
  }

  .brand-group {
    min-width: 0;
    gap: 4px;
  }

  /* LOGO 區縮小，避免擠爆 */
  .logo-link {
    flex: 1 1 auto;
    min-width: 0;
    gap: 8px;
  }
  .logo-img {
    width: 28px;
    flex-shrink: 0;
  }
  .logo-text {
    font-size: 20px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }

  .right-group {
    gap: 8px;
  }

  /* AI 按鈕在手機上縮小一點，仍留在導覽列右側 */
  .ai-consult-link {
    font-size: 12px;
    padding: 4px 6px;
  }

  .desktop-only {
    display: none;
  }
  .mobile-only {
    display: flex;
  }

  .divider-line {
    margin-top: 12px;
  }

  .mobile-menu-panel {
    width: 80%;
    max-width: 380px;
    min-width: 280px;
    box-shadow: -2px 0 12px rgba(0, 0, 0, 0.25);
  }
}

/* 更小尺寸微調字級 */
@media (max-width: 400px) {
  .navbar {
    padding: 10px 12px 0;
    gap: 6px;
  }
  .logo-text {
    font-size: 18px;
  }
  .ai-consult-link {
    font-size: 11px;
    padding: 3px 5px;
  }
  .mobile-login-btn {
    max-width: 220px;
    font-size: 15px;
    padding: 9px 12px;
  }
}
</style>
