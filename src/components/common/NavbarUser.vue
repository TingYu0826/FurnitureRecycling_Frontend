<template>
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左邊 LOGO + 標題 -->
      <RouterLink to="/" class="logo-link">
        <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
        <span class="logo-text">家具回收通</span>
      </RouterLink>

      <!-- 桌機版選單 -->
      <nav class="menu desktop-only">
        <RouterLink
            to="/apply"
            class="menu-link"
            :class="{ active: $route.path === '/apply' }"
        >
          清運申請
          <div class="indicator" v-if="$route.path === '/apply'"></div>
        </RouterLink>

        <RouterLink
            to="/cases"
            class="menu-link"
            :class="{ active: $route.path === '/cases' }"
        >
          案件查詢
          <div class="indicator" v-if="$route.path === '/cases'"></div>
        </RouterLink>

        <RouterLink
            to="/profile"
            class="profile-link"
            :class="{ active: $route.path === '/profile' }"
        >
          <span v-if="isMember">
            您好，{{ displayName }}
          </span>
          <span v-else>
            登入 ｜ 註冊
          </span>
          <div class="indicator" v-if="$route.path === '/profile'"></div>
        </RouterLink>

        <button class="menu-pill" v-if="isMember" @click="logout">登出</button>
      </nav>

      <!-- 手機版選單按鈕（漢堡） -->
      <button class="mobile-menu-btn mobile-only" @click="toggleMobileMenu" aria-label="開啟選單">
        <span class="burger-line"></span>
        <span class="burger-line"></span>
        <span class="burger-line"></span>
      </button>
    </div>

    <div class="divider-line"></div>

    <!-- 手機版：右側滑出浮層選單（與 NavbarGuest.vue 同風格） -->
    <transition name="fade-menu">
      <div
          v-if="showMobileMenu"
          class="mobile-menu-overlay mobile-only"
          @click.self="closeMobileMenu"
      >
        <div class="mobile-menu-panel">
          <!-- 關閉按鈕 -->
          <button
              class="mobile-close-btn"
              @click="closeMobileMenu"
              aria-label="關閉選單"
          >
            ✕
          </button>

          <!-- 標題列 -->
          <div class="mobile-title-row">
            <span class="mobile-logo-text">家具回收通</span>
          </div>

          <!-- 功能選單 -->
          <nav class="mobile-menu-content">
            <RouterLink
                to="/apply"
                class="mobile-item"
                :class="{ active: $route.path === '/apply' }"
                @click="closeMobileMenu"
            >
              清運申請
              <div
                  class="mobile-indicator"
                  v-if="$route.path === '/apply'"
              ></div>
            </RouterLink>

            <RouterLink
                to="/cases"
                class="mobile-item"
                :class="{ active: $route.path === '/cases' }"
                @click="closeMobileMenu"
            >
              案件查詢
              <div
                  class="mobile-indicator"
                  v-if="$route.path === '/cases'"
              ></div>
            </RouterLink>

            <RouterLink
                to="/profile"
                class="mobile-item"
                :class="{ active: $route.path === '/profile' }"
                @click="closeMobileMenu"
            >
              會員資料
              <div
                  class="mobile-indicator"
                  v-if="$route.path === '/profile'"
              ></div>
            </RouterLink>

            <!-- 問候區 -->
            <div class="mobile-hello">
              <template v-if="isMember">
                您好，{{ displayName }}
              </template>
              <template v-else>
                <RouterLink to="/login" class="mobile-link-inline">登入</RouterLink>
                <span class="mobile-separator">｜</span>
                <RouterLink to="/register" class="mobile-link-inline">註冊</RouterLink>
              </template>
            </div>

            <!-- 登出按鈕（你說要保留這一顆） -->
            <button
                class="mobile-logout-btn"
                v-if="isMember"
                @click="handleMobileLogout"
            >
              登出
            </button>
          </nav>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
// =========================
// Vue 3 Composition API
// =========================
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
// =========================
// Vue Router
// =========================
import { RouterLink, useRouter } from 'vue-router'
// =========================
// 全域登入狀態
// =========================
import { authState } from '../../stores/loginState.js'

// 本地快取使用者資料
const user = ref(null)
function readUser () {
  try {
    const rawFR = localStorage.getItem('fr:currentUser')
    const rawCurrent = localStorage.getItem('currentUser')
    const rawUser = localStorage.getItem('user')
    const raw = rawFR || rawCurrent || rawUser
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function refresh () {
  user.value = readUser()
}

// 顯示名稱
const displayName = computed(() => {
  const u = (authState && authState.currentUser) || authState || {}
  return (
      authState.userName ||
      u.fullName ||
      u.name ||
      u.displayName ||
      u.userName ||
      '會員'
  )
})

const isMember = computed(() => {
  try { if (authState.isLoggedIn) return true } catch {}
  try { if (localStorage.getItem('fr:isMember') === '1') return true } catch {}
  return !!(user.value && (user.value.isMember || user.value.userId))
})

// 手機側邊選單狀態
const router = useRouter()
const showMobileMenu = ref(false)

function toggleMobileMenu () {
  showMobileMenu.value = !showMobileMenu.value
}
function closeMobileMenu () {
  showMobileMenu.value = false
}

// 登出共用邏輯
function baseLogout () {
  try { authState.logout() } catch {}
  alert('您已登出')
  router.push('/')
}
function logout () {
  baseLogout()
}
function handleMobileLogout () {
  baseLogout()
  closeMobileMenu()
}

// 開啟側欄時鎖住 body 捲動
watch(showMobileMenu, open => {
  if (open) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

onMounted(() => {
  refresh()
  window.addEventListener('storage', refresh)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', refresh)
  document.body.style.overflow = ''
})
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
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow-x: hidden;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

/* 左側：logo 圖 + 文本 */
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
  font-size: 28px;
  font-weight: 700;
  color: #0057B8;
  line-height: 1.2;
}

/* 桌機版選單 */
.menu {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 20px;
  font-weight: 600;
}
.menu-link,
.profile-link {
  position: relative;
  color: #0057B8;
  text-decoration: none;
  padding: 8px 12px;
  border-radius: 6px;
  transition: color .2s ease;
  white-space: nowrap;
}
.menu-link:hover,
.profile-link:hover {
  color: #0071d9;
}

.profile-link {
  color: #000;
  font-weight: 500;
  font-size: 18px;
}
.profile-link.active {
  color: #0057B8;
  font-weight: 700;
}

/* Active 指示線 */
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
  animation: slideIn .3s ease;
}
@keyframes slideIn {
  from { transform: translateX(-50%) scaleX(0); }
  to   { transform: translateX(-50%) scaleX(1); }
}

/* 登出按鈕（桌機） */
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

/* 手機版：漢堡按鈕 */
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
  background: #fff;
  border-radius: 1px;
}

/* ===== 手機側邊浮層（與 NavbarGuest.vue 同風格） ===== */
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  z-index: 1100;
  display: flex;
  justify-content: flex-end;
}

/* 右側白色面板 */
.mobile-menu-panel {
  width: 80%;
  max-width: 380px;
  min-width: 280px;
  height: 100%;
  background: #ffffff;
  padding: 20px 24px 32px;
  box-shadow: -2px 0 12px rgba(0,0,0,0.25);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;
  animation: slide-in .25s ease-out;
}

/* 關閉按鈕 */
.mobile-close-btn {
  position: absolute;
  top: 16px;
  right: 20px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #0057B8;
  font-size: 22px;
  cursor: pointer;
}

/* 標題列 */
.mobile-title-row {
  margin-top: 20px;
}
.mobile-logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #0057B8;
}

/* 內容區 */
.mobile-menu-content {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 選單項目 */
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
  animation: slideInMobile .3s ease;
}
@keyframes slideInMobile {
  from { transform: translateY(-50%) scaleY(0); }
  to   { transform: translateY(-50%) scaleY(1); }
}

/* 問候文字 */
.mobile-hello {
  margin-top: 8px;
  color: #000;
  font-size: 16px;
  font-weight: 500;
}
.mobile-link-inline {
  color: #0057B8;
  text-decoration: none;
  font-weight: 600;
}
.mobile-link-inline:hover {
  color: #0071d9;
}
.mobile-separator {
  color: #999;
  margin: 0 4px;
}

/* 手機版登出按鈕 */
.mobile-logout-btn {
  margin-top: 8px;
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
.mobile-logout-btn:hover {
  filter: brightness(1.05);
}

/* RWD 控制 */
.desktop-only { display: flex; }
.mobile-only { display: none; }

@media (max-width: 768px) {
  .navbar {
    padding: 12px 16px 0;
    gap: 8px;
  }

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
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    display: block;
  }

  .desktop-only { display: none; }
  .mobile-only { display: flex; }

  .divider-line {
    margin-top: 12px;
  }
}

/* 特小尺寸微調 */
@media (max-width: 400px) {
  .navbar {
    padding: 10px 12px 0;
    gap: 8px;
  }
  .logo-text {
    font-size: 20px;
  }
  .mobile-menu-panel {
    padding: 18px 18px 24px;
  }
  .mobile-logo-text {
    font-size: 18px;
  }
  .mobile-hello {
    font-size: 14px;
  }
  .mobile-logout-btn {
    font-size: 14px;
    padding: 8px 12px;
  }
}

/* 浮層淡入動畫 */
.fade-menu-enter-active,
.fade-menu-leave-active {
  transition: opacity .18s ease;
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
</style>
