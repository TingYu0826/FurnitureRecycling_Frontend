<template>
  <!-- 導覽列外層，固定在最上方 -->
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左邊 LOGO，點擊回首頁 -->
      <RouterLink to="/" class="logo">
        家具回收通
      </RouterLink>

      <!-- 桌機版選單（768px 以上顯示） -->
      <nav class="menu desktop-only">
        <!-- 清運申請頁連結，路徑為 /apply，當前頁面高亮顯示 -->
        <RouterLink to="/apply" class="menu-link" :class="{ active: $route.path === '/apply' }">
          清運申請
          <div class="indicator" v-if="$route.path === '/apply'"></div>
        </RouterLink>

        <!-- 案件查詢頁連結，路徑為 /cases，當前頁面高亮顯示 -->
        <RouterLink to="/cases" class="menu-link" :class="{ active: $route.path === '/cases' }">
          案件查詢
          <div class="indicator" v-if="$route.path === '/cases'"></div>
        </RouterLink>

        <!-- 會員資料頁連結，顯示使用者名稱，路徑為 /profile，當前頁面高亮顯示 -->
        <RouterLink
            to="/profile"
            class="profile-link"
            :class="{ active: $route.path === '/profile' }"
        >
          您好，{{ authState.userName || '使用者' }}
          <div class="indicator" v-if="$route.path === '/profile'"></div>
        </RouterLink>

        <!-- 登出按鈕 -->
        <button class="menu-pill" @click="logout">
          登出
        </button>
      </nav>

      <!-- 手機版選單按鈕（768px 以下顯示，控制選單開關） -->
      <button class="mobile-menu-btn mobile-only" @click="toggleMobileMenu">
        <span class="burger-line"></span>
        <span class="burger-line"></span>
        <span class="burger-line"></span>
      </button>
    </div>

    <!-- 分隔線，視覺區隔導覽列與內容 -->
    <div class="divider-line"></div>

    <!-- 手機版下拉選單，展開時顯示 -->
    <transition name="fade">
      <nav v-if="showMobileMenu" class="mobile-menu-panel mobile-only">
        <!-- 清運申請頁連結，點擊後關閉選單 -->
        <RouterLink
            to="/apply"
            class="mobile-item"
            :class="{ active: $route.path === '/apply' }"
            @click="closeMobileMenu"
        >
          清運申請
          <div class="mobile-indicator" v-if="$route.path === '/apply'"></div>
        </RouterLink>

        <!-- 案件查詢頁連結，點擊後關閉選單 -->
        <RouterLink
            to="/cases"
            class="mobile-item"
            :class="{ active: $route.path === '/cases' }"
            @click="closeMobileMenu"
        >
          案件查詢
          <div class="mobile-indicator" v-if="$route.path === '/cases'"></div>
        </RouterLink>

        <!-- 會員資料頁連結，點擊後關閉選單 -->
        <RouterLink
            to="/profile"
            class="mobile-item"
            :class="{ active: $route.path === '/profile' }"
            @click="closeMobileMenu"
        >
          會員資料
          <div class="mobile-indicator" v-if="$route.path === '/profile'"></div>
        </RouterLink>

        <!-- 手機版顯示使用者名稱 -->
        <div class="mobile-hello">
          您好，{{ authState.userName || '使用者' }}
        </div>

        <!-- 手機版登出按鈕 -->
        <button class="mobile-logout-btn" @click="handleMobileLogout">
          登出
        </button>
      </nav>
    </transition>
  </header>
</template>

<script setup>
import { ref } from 'vue' // Vue 響應式 API
import { RouterLink, useRouter } from 'vue-router' // Vue Router 元件與路由方法
import { authState } from '../../stores/loginState.js' // 登入狀態管理

const router = useRouter() // 路由實例
const showMobileMenu = ref(false) // 手機選單開關狀態

// 切換手機選單顯示/隱藏
function toggleMobileMenu() {
  showMobileMenu.value = !showMobileMenu.value
}

// 關閉手機選單
function closeMobileMenu() {
  showMobileMenu.value = false
}

// 登出共用邏輯
function baseLogout() {
  authState.isLoggedIn = false
  authState.userName = ''
  authState.userEmail = ''
  authState.userPhone = ''
  authState.userAddress = ''
  alert('您已登出')
  router.push('/register')
}

// 桌機登出
function logout() {
  baseLogout()
}

// 手機登出
function handleMobileLogout() {
  baseLogout()
  closeMobileMenu()
}
</script>

<style scoped>
/* ===== 外層結構 ===== */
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

/* 第一行：LOGO + 導覽選單 */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
}

/* LOGO */
.logo {
  font-size: 28px;
  font-weight: 700;
  color: #0057B8;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
}

/* 桌機版選單 */
.menu {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 20px;
  font-weight: 600;
}

/* 基本連結 */
.menu-link,
.profile-link {
  position: relative;
  color: #0057B8;
  text-decoration: none;
  padding: 8px 12px;
  border-radius: 6px;
  white-space: nowrap;
  transition: color 0.2s ease;
}
.menu-link:hover,
.profile-link:hover {
  color: #0071d9;
}

/* 會員名稱（您好，XXX）樣式 */
.profile-link {
  color: #000;
  font-weight: 500;
  font-size: 18px;
}
.profile-link.active {
  color: #0057B8;
  font-weight: 700;
}

/* Active 指示線動畫 */
.menu-link .indicator,
.profile-link .indicator {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 3px;
  background: #0057B8;
  border-radius: 2px;
  animation: slideIn 0.3s ease;
}
@keyframes slideIn {
  from { transform: translateX(-50%) scaleX(0); }
  to { transform: translateX(-50%) scaleX(1); }
}

/* 登出按鈕（桌機版） */
.menu-pill {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}
.menu-pill:hover {
  filter: brightness(1.05);
}

/* 分隔線 */
.divider-line {
  border-top: 1px solid #1a1a1a20;
  margin: 16px 20px 0;
  height: 0;
}

/* ===== 手機版 ===== */
.mobile-menu-btn {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 40px;
  cursor: pointer;
}
.burger-line {
  width: 24px;
  height: 2px;
  background-color: #fff;
  border-radius: 1px;
}

/* 手機版選單展開區 */
.mobile-menu-panel {
  background: #fff;
  border-top: 1px solid #1a1a1a20;
  border-bottom: 1px solid #1a1a1a20;
  padding: 12px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 18px;
}
.mobile-item {
  position: relative;
  text-decoration: none;
  color: #0057B8;
  font-weight: 600;
  padding: 8px 0;
}
.mobile-item:hover {
  color: #0071d9;
}
.mobile-indicator {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background: #0057B8;
  border-radius: 2px;
  animation: slideInMobile 0.3s ease;
}
@keyframes slideInMobile {
  from { transform: translateY(-50%) scaleY(0); }
  to { transform: translateY(-50%) scaleY(1); }
}

/* 手機版您好文字 */
.mobile-hello {
  color: #000;
  font-size: 16px;
  font-weight: 500;
}

/* 手機版登出 */
.mobile-logout-btn {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  width: fit-content;
  cursor: pointer;
}

/* RWD 控制 */
.desktop-only { display: flex; }
.mobile-only { display: none; }

@media (max-width: 768px) {
  .navbar { padding: 12px 16px 0; }
  .logo { font-size: 24px; }
  .desktop-only { display: none; }
  .mobile-only { display: flex; }
  .mobile-menu-panel.mobile-only { display: flex; }
  .divider-line { margin-top: 12px; }
}

/* ========================= */
/*        RWD: <=400px       */
/* ========================= */
@media (max-width: 400px) {
  .navbar {
    padding: 10px 12px 0;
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

  .mobile-menu-btn {
    min-width: 40px;
    min-height: 36px;
    padding: 8px 10px;
    gap: 5px;
  }

  .burger-line {
    width: 20px;
    height: 2px;
  }

  .mobile-menu-panel {
    padding: 10px 12px 12px;
    gap: 12px;
    font-size: 16px;
  }

  .mobile-item {
    padding: 6px 0;
    font-size: 16px;
  }

  .mobile-hello {
    font-size: 14px;
  }

  .mobile-logout-btn {
    font-size: 14px;
    padding: 8px 12px;
  }

  .divider-line {
    margin: 10px 12px 0;
  }
}

/* 淡入動畫 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
