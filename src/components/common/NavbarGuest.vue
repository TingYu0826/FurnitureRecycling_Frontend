<template>
  <!-- 導覽列區塊，訪客（未登入）專用 -->
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 品牌群組：Logo + AI 檢測連結 -->
      <div class="brand-group">
        <!-- 左邊 LOGO 與標題，點擊回首頁 -->
        <RouterLink to="/" class="logo-link">
          <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
          <span class="logo-text">家具回收通</span>
        </RouterLink>
        <RouterLink to="/ai-consult" class="ai-consult-link" @click="closeMenu">AI檢測可回收家具類型</RouterLink>
      </div>

      <!-- 漢堡按鈕（手機展開選單用，受 isMenuOpen 響應式資料控制） -->
      <button class="hamburger" @click="toggleMenu" :class="{ active: isMenuOpen }">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <!-- 右邊登入選單（桌機顯示，手機收合，受 isMenuOpen 響應式資料控制） -->
      <nav class="menu" :class="{ active: isMenuOpen }">
        <RouterLink to="/login" class="menu-link login-pill" @click="closeMenu">
          登入 ｜ 註冊
        </RouterLink>
      </nav>
    </div>
    <!-- 下方分隔線 -->
    <div class="divider-line"></div>
  </header>
</template>

<script setup>
// =========================
// 【Vue Router】RouterLink 元件
// =========================
import { RouterLink } from 'vue-router'
// =========================
// 【Vue 3 Composition API】響應式資料
// =========================
import { ref } from 'vue'
// =========================
// 【響應式資料】isMenuOpen 控制選單展開/收合
// =========================
const isMenuOpen = ref(false)
// =========================
// 【JS 方法】切換選單展開/收合
// =========================
const toggleMenu = () => (isMenuOpen.value = !isMenuOpen.value)
// =========================
// 【JS 方法】關閉選單
// =========================
const closeMenu = () => (isMenuOpen.value = false)
</script>

<style scoped>
/* ========== 導覽列外層區塊 ========== */
.navbar-wrap {
  position: fixed;
  top: 0; left: 0; right: 0;
  background: #fff;
  z-index: 1000;
  font-family: "Noto Sans TC", sans-serif;
  box-shadow: 0 2px 4px rgba(0,0,0,0.03);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow-x: hidden;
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

/* 品牌群組：Logo + AI 檢測連結 */
.brand-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}

/* 左側 LOGO 區（品牌） */
.logo-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  white-space: nowrap;
}
.logo-img { width: 42px; height: auto; }
.logo-text {
  font-size: 32px;
  font-weight: 700;
  color: #0057B8;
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
  color: #0057B8;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
}
.login-pill { background: #0057B8; color: #fff; border: 1px solid #0057B8; padding: 8px 12px; border-radius:6px; font-weight:600 }
.login-pill:hover { filter:brightness(0.95); }

/* 漢堡按鈕（預設桌機隱藏，手機顯示） */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 24px; height: 20px;
  background: transparent;
  border: 0; padding: 0;
  cursor: pointer;
}
.hamburger span {
  display: block;
  width: 100%; height: 2px;
  background: #0057B8;
  border-radius: 2px;
  transition: transform .25s ease, opacity .25s ease;
}
.hamburger.active span:nth-child(1){ transform: translateY(9px) rotate(45deg); }
.hamburger.active span:nth-child(2){ opacity: 0; }
.hamburger.active span:nth-child(3){ transform: translateY(-9px) rotate(-45deg); }

/* 分隔線 */
.divider-line { border-top: 1px solid #1a1a1a20; margin: 16px 20px 0; height: 0; }

/* AI Consult Link */
.ai-consult-link {
  font-size:14px; font-weight:600; color:#E67A00; text-decoration:none; padding:6px 10px; border:1px solid #E67A00; border-radius:6px; white-space:nowrap;
}
.ai-consult-link:hover { background:#E67A00; color:#fff; }

/* ========== 手機斷點 RWD ========== */
@media (max-width: 768px){
  .navbar { padding: 12px 16px 0; gap: 8px; }
  .brand-group { flex:1 1 auto; min-width:0; }
  /* 讓左側可伸縮並啟用省略號 */
  .logo-link {
    flex: 1 1 auto;
    min-width: 0;        /* 省略號關鍵 */
    gap: 8px;
  }
  .logo-img {
    width: 28px;
    flex-shrink: 0;      /* 圖示不被壓縮 */
  }
  .logo-text {
    font-size: 22px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
    line-height: 1.2;
  }
  /* 顯示漢堡，隱藏桌機選單 */
  .hamburger { display: flex; flex: 0 0 auto; }
  .menu {
    position: absolute;
    top: 100%; left: 0; right: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: #fff;
    box-shadow: 0 4px 12px rgba(0,0,0,.08);
    padding: 12px 16px;
    transform: translateY(-12px);
    opacity: 0; visibility: hidden;
    transition: transform .25s ease, opacity .25s ease, visibility .25s;
    font-size: 16px;
    border-top: 1px solid #1a1a1a14;
  }
  .menu.active {
    transform: translateY(0);
    opacity: 1; visibility: visible;
  }
  .menu-link, .login-pill {
    text-align: center;
    padding: 12px 14px;
    border-radius: 6px;
  }
  .divider-line { margin-top: 12px; }
  /* 手機時放進摺疊選單 */
  .ai-consult-link { display:none; }
  .menu.active .ai-consult-link{ display:block; }
}

/* 更小尺寸微調字級 */
@media (max-width: 400px){
  .navbar { padding: 10px 12px 0; gap: 8px; }
  .logo-text { font-size: 20px; }
}
</style>
