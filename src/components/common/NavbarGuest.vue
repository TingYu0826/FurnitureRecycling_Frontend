<template>
  <!-- 導覽列區塊，訪客（未登入）專用 -->
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左邊 LOGO 與標題，點擊回首頁 -->
      <RouterLink to="/" class="logo-link">
        <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
        <span class="logo-text">家具回收通</span>
      </RouterLink>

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

      <!-- 桌機版登入按鈕 -->
      <nav class="menu desktop-only">
        <RouterLink to="/login" class="menu-link login-pill">
          登入 ｜ 註冊
        </RouterLink>
      </nav>
    </div>
    <!-- 下方分隔線 -->
    <div class="divider-line"></div>

    <!-- 手機版全螢幕浮層選單 -->
    <transition name="fade-menu">
      <div
          v-if="isMenuOpen"
          class="mobile-menu-overlay"
          @click.self="closeMenu"
      >
        <div class="mobile-menu-panel">
          <!-- 上方關閉按鈕 -->
          <button class="mobile-close-btn" @click="closeMenu" aria-label="關閉選單">
            ✕
          </button>

          <!-- 內容區：之後要加其他項目可往下排 -->
          <div class="mobile-menu-content">
            <div class="mobile-title-row">
              <span class="mobile-logo-text">家具回收通</span>
            </div>

            <!-- 大型登入按鈕 -->
            <RouterLink
                to="/login"
                class="mobile-login-btn"
                @click="closeMenu"
            >
              登入 / 註冊會員
            </RouterLink>

            <!-- 底部可放一些連結（先留白，之後需要再加） -->
            <!--
            <div class="mobile-footer-links">
              <button class="mobile-link-btn">網站導覽</button>
              <button class="mobile-link-btn">聯絡我們</button>
            </div>
            -->
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
// =========================
// 【Vue Router】RouterLink 元件
// =========================
import { RouterLink } from 'vue-router'
// =========================
// 【Vue 3 Composition API】響應式資料 + 監看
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

// 當手機選單打開時，鎖住 body 捲動（避免整頁上下滑）
watch(isMenuOpen, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// 元件卸載時，記得把 body 還原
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

/* 左側 LOGO 區（品牌） */
.logo-link {
  display: flex;
  align-items: center;
  gap: 10px;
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
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.hamburger.active span:nth-child(1) {
  transform: translateY(9px) rotate(45deg);
}
.hamburger.active span:nth-child(2) {
  opacity: 0;
}
.hamburger.active span:nth-child(3) {
  transform: translateY(-9px) rotate(-45deg);
}

/* 分隔線 */
.divider-line {
  border-top: 1px solid #1a1a1a20;
  margin: 16px 20px 0;
  height: 0;
}

/* ========== 手機全螢幕浮層選單 ========== */
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45); /* 背景半透明遮罩 */
  z-index: 1100;
  display: flex;
  justify-content: flex-end; /* 面板靠右（也可以改成 center） */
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
  color:#0057b8;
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

/* 上方標題列（可放 LOGO 或說明） */
.mobile-title-row {
  margin-top: 20px;
}
.mobile-logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #0057b8;
}

/* 大型登入按鈕（縮小版） */
.mobile-login-btn {
  display: block;
  width: 100%;          /* 先吃滿容器寬度 */
  max-width: 260px;     /* 但最多 260px，看起來比較精緻 */
  margin: 24px auto 0;  /* 上方留白，左右自動＝水平置中 */

  text-align: center;
  padding: 10px 16px;   /* 按鈕高度由 padding 決定，這裡已經比之前矮 */
  border-radius: 8px; /* 膠囊型圓角 */

  background: #0057b8;
  color: #fff;
  font-size: 16px;      /* 字級調小 */
  font-weight: 600;
  text-decoration: none;
}
.mobile-login-btn:hover {
  filter: brightness(0.95);
}

/* 之後如果要加底部連結可用 */
/*
.mobile-footer-links {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mobile-link-btn {
  background: transparent;
  border: none;
  padding: 4px 0;
  text-align: left;
  font-size: 15px;
  color: #333;
  cursor: pointer;
}
*/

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

  /* 左側 LOGO 可縮放，避免把按鈕擠下去 */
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
    font-size: 22px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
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

  .mobile-menu-overlay {
    justify-content: flex-end; /* 面板靠右 */
  }

  .mobile-menu-panel {
    width: 80%;          /* 不用 100%，改成 80% 比較好看 */
    max-width: 380px;    /* 避免太大 */
    min-width: 280px;    /* 避免太窄 */
    border-radius: 0;    /* 可以保留或改成圓角，看你要不要 */
    box-shadow: -2px 0 12px rgba(0,0,0,0.25);
  }

}

/* 更小尺寸微調字級 */
@media (max-width: 400px) {
  .navbar {
    padding: 10px 12px 0;
    gap: 8px;
  }
  .logo-text {
    font-size: 20px;
  }
  .mobile-login-btn {
    max-width: 220px;   /* 更窄一點 */
    font-size: 15px;    /* 字再小一級 */
    padding: 9px 12px;  /* 高度再矮一點 */
  }
}
</style>
