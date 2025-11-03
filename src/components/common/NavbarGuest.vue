<template>
  <!-- 導覽列外層，固定在最上方 -->
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左邊LOGO：點擊回首頁 -->
      <RouterLink to="/" class="logo">家具回收通</RouterLink>

      <!-- 漢堡按鈕 (手機版顯示，控制選單開關) -->
      <button class="hamburger" @click="toggleMenu" :class="{ active: isMenuOpen }">
        <!-- 三條線代表漢堡圖示 -->
        <span></span>
        <span></span>
        <span></span>
      </button>

      <!-- 右邊登入/註冊選單，手機版下拉，桌機版橫排 -->
      <nav class="menu" :class="{ active: isMenuOpen }">
        <!-- 點擊後會關閉選單 -->
        <RouterLink to="/login" class="menu-link login-pill" @click="closeMenu">
          登入 ｜ 註冊
        </RouterLink>
      </nav>
    </div>

    <!-- 分隔線，視覺區隔導覽列與內容 -->
    <div class="divider-line"></div>
  </header>
</template>

<script setup>
import { RouterLink } from 'vue-router' // 匯入 Vue Router 的 RouterLink 元件
import { ref } from 'vue' // 匯入 Vue 的響應式 API

// 控制漢堡選單開關的狀態（手機版用）
const isMenuOpen = ref(false)

// 切換選單開關（點擊漢堡按鈕）
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

// 關閉選單（點擊選單項目時）
const closeMenu = () => {
  isMenuOpen.value = false
}
</script>

<style scoped>
/* ===== 外層固定在最上面 ===== */
.navbar-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: #ffffff;
  z-index: 1000;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  box-shadow: 0 2px 4px rgba(0,0,0,0.03);
}

/* 第一行：LOGO + 右邊選單 */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;          /* 置中對齊，桌機版美觀 */
  padding: 16px 20px 0;
}

/* 左邊 LOGO 樣式 */
.logo {
  font-size: 32px;
  font-weight: 700;
  color: #0057B8;
  line-height: 1.2;
  white-space: nowrap;
  text-decoration: none;
}

/* 右邊選單區塊 */
.menu {
  display: flex;
  gap: 32px;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.2;
  /* flex-wrap: wrap;  ← 拿掉，避免中等寬度時意外掉行 */
}

/* 登入 / 註冊按鈕外觀 */
.menu-link {
  color: #0057B8;
  background: transparent;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
}

.login-pill {
  background: #0057B8;
  color: #fff;
}
.login-pill:hover {
  filter: brightness(1.05);
  text-decoration: none;
}

/* 漢堡按鈕（手機版） */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: space-around;
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 1001;
}

.hamburger span {
  width: 24px;
  height: 3px;
  background: #0057B8;
  border-radius: 2px;
  transition: all 0.3s ease;
  transform-origin: center;
}

/* 漢堡按鈕展開動畫 */
.hamburger.active span:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
}

.hamburger.active span:nth-child(2) {
  opacity: 0;
}

.hamburger.active span:nth-child(3) {
  transform: rotate(-45deg) translate(7px, -6px);
}

/* 底下分隔線，導覽列與內容區隔 */
.divider-line {
  border-top: 1px solid #1a1a1a20;
  margin: 16px 20px 0;
  height: 0;
}

/* ========================= */
/*        RWD: <=768px       */
/* ========================= */
@media (max-width: 768px) {
  .navbar {
    padding: 12px 16px 0;
  }

  .logo {
    font-size: 24px;
    line-height: 1.2;
  }

  /* 顯示漢堡按鈕（手機版） */
  .hamburger {
    display: flex;
  }

  /* 隱藏桌機版選單，改為下拉模式 */
  .menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    transform: translateY(-100%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    flex-direction: column;
    padding: 16px 20px;
    gap: 12px;
    font-size: 16px;
    line-height: 1.2;
  }

  /* 菜單打開時的樣式 */
  .menu.active {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
  }

  .menu-link {
    padding: 12px 16px;
    border-radius: 6px;
    text-align: center;
  }

  .login-pill {
    font-size: 16px;
    font-weight: 600;
    padding: 12px 16px;
  }

  .divider-line {
    margin-top: 12px;
  }
}

/* ========================= */
/*        RWD: <=400px       */
/* ========================= */
@media (max-width: 400px) {
  .navbar {
    flex-wrap: nowrap;
    gap: 8px;
  }

  .logo {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    max-width: 70%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hamburger {
    width: 20px;
    height: 20px;
  }

  .hamburger span {
    width: 20px;
    height: 2px;
  }

  .menu {
    padding: 12px 16px;
    gap: 8px;
    font-size: 15px;
  }

  .login-pill {
    font-size: 15px;
    padding: 10px 12px;
    line-height: 1.2;
  }
}
</style>
