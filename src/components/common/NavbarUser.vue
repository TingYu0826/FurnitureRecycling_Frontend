<template>
  <header class="navbar-wrap">
    <div class="navbar">
      <!-- 左側：只放 Logo -->
      <div class="brand-group">
        <RouterLink to="/" class="logo-link">
          <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
          <span class="logo-text">家具回收通</span>
        </RouterLink>
      </div>

      <!-- 右側：AI 按鈕 + 桌機選單 + 手機漢堡 -->
      <div class="right-group">
        <!-- AI 檢測按鈕：桌機＋手機都顯示，固定在右側 -->
        <RouterLink
            :to="{ name: 'AiConsult' }"
            class="ai-consult-link"
            @click="closeMobileMenu"
        >
          AI檢測可回收家具類型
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

        <!-- 手機版選單按鈕 -->
        <button
            class="mobile-menu-btn mobile-only"
            @click="toggleMobileMenu"
            aria-label="開啟選單"
        >
          <span class="burger-line"></span>
          <span class="burger-line"></span>
          <span class="burger-line"></span>
        </button>
      </div>
    </div>

    <div class="divider-line"></div>

    <!-- 手機版：全螢幕黑底 + 右側側邊欄（結構跟 NavbarGuest 類似） -->
    <transition name="fade-menu">
      <div
          v-if="showMobileMenu"
          class="mobile-menu-overlay"
          @click.self="closeMobileMenu"
      >
        <div class="mobile-menu-panel">
          <!-- 右上角關閉按鈕 -->
          <button
              class="mobile-close-btn"
              @click="closeMobileMenu"
              aria-label="關閉選單"
          >
            ✕
          </button>

          <!-- 內容區（不放 AI，AI 固定在上方導覽列右側） -->
          <div class="mobile-menu-content">
            <div class="mobile-title-row">
              <span class="mobile-logo-text">家具回收通</span>
            </div>

            <RouterLink
                to="/apply"
                class="mobile-item"
                :class="{ active: $route.path === '/apply' }"
                @click="closeMobileMenu"
            >
              清運申請
              <div class="mobile-indicator" v-if="$route.path === '/apply'"></div>
            </RouterLink>

            <RouterLink
                to="/cases"
                class="mobile-item"
                :class="{ active: $route.path === '/cases' }"
                @click="closeMobileMenu"
            >
              案件查詢
              <div class="mobile-indicator" v-if="$route.path === '/cases'"></div>
            </RouterLink>

            <RouterLink
                to="/profile"
                class="mobile-item"
                :class="{ active: $route.path === '/profile' }"
                @click="closeMobileMenu"
            >
              會員資料
              <div class="mobile-indicator" v-if="$route.path === '/profile'"></div>
            </RouterLink>

            <!-- 會員問候 / 登入註冊 -->
            <div class="mobile-hello">
              <template v-if="isMember">
                您好，{{ displayName }}
              </template>
              <template v-else>
                <RouterLink to="/login" class="menu-link">登入</RouterLink>
                <span style="color:#999">｜</span>
                <RouterLink to="/register" class="menu-link">註冊</RouterLink>
              </template>
            </div>

            <!-- 手機版登出按鈕 -->
            <button
                class="mobile-logout-btn"
                v-if="isMember"
                @click="handleMobileLogout"
            >
              登出
            </button>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { authState } from '../../stores/loginState.js'

// 本地快取使用者資料
const user = ref(null)
function readUser() {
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
function refresh() {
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

// 是否為會員
const isMember = computed(() => {
  try {
    if (authState.isLoggedIn) return true
  } catch {}
  try {
    if (localStorage.getItem('fr:isMember') === '1') return true
  } catch {}
  return !!(user.value && (user.value.isMember || user.value.userId))
})

// 手機版選單狀態
const router = useRouter()
const showMobileMenu = ref(false)

function toggleMobileMenu() {
  showMobileMenu.value = !showMobileMenu.value
}
function closeMobileMenu() {
  showMobileMenu.value = false
}

// 登出邏輯
function baseLogout() {
  try {
    authState.logout()
  } catch {}
  alert('您已登出')
  router.push('/')
}
function logout() {
  baseLogout()
}
function handleMobileLogout() {
  baseLogout()
  closeMobileMenu()
}

// 鎖 body 捲動 + storage 監聽
watch(showMobileMenu, (open) => {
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

/* 左側：Logo */
.brand-group {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
}

/* 右側：AI 按鈕 + 桌機選單 + 手機漢堡 */
.right-group {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 0 0 auto;
}

/* Logo 區 */
.logo-link {
  display:flex;
  align-items:center;
  gap:6px;
  text-decoration:none;
  white-space:nowrap;
}
.logo-img { width:42px; height:auto; }
.logo-text {
  font-size:28px;
  font-weight:700;
  color:#0057B8;
  line-height:1.2;
}

/* AI 檢測按鈕（右側） */
.ai-consult-link {
  font-size:14px;
  font-weight:600;
  color:#E67A00;
  text-decoration:none;
  padding:6px 10px;
  border:1px solid #E67A00;
  border-radius:6px;
  white-space:nowrap;
}
.ai-consult-link:hover {
  background:#E67A00;
  color:#fff;
}

/* 桌機版選單 */
.menu {
  display:flex;
  align-items:center;
  gap:24px;
  font-size:20px;
  font-weight:600;
}
.menu-link,
.profile-link {
  position:relative;
  color:#0057B8;
  text-decoration:none;
  padding:8px 12px;
  border-radius:6px;
  transition:color .2s ease;
  white-space:nowrap;
}
.menu-link:hover,
.profile-link:hover {
  color:#0071d9;
}

.profile-link {
  color:#000;
  font-weight:500;
  font-size:18px;
}
.profile-link.active {
  color:#0057B8;
  font-weight:700;
}

/* Active 指示線 */
.menu-link .indicator,
.profile-link .indicator {
  position:absolute;
  bottom:-8px;
  left:50%;
  transform:translateX(-50%);
  width:80%;
  height:3px;
  background:#0057B8;
  border-radius:2px;
  animation:slideIn .3s ease;
}
@keyframes slideIn {
  from { transform:translateX(-50%) scaleX(0) }
  to   { transform:translateX(-50%) scaleX(1) }
}

/* 登出按鈕（桌機） */
.menu-pill {
  background:#0057B8;
  color:#fff;
  border:none;
  border-radius:6px;
  padding:10px 16px;
  font-size:18px;
  font-weight:600;
  cursor:pointer;
}
.menu-pill:hover { filter:brightness(1.05); }

/* 分隔線 */
.divider-line {
  border-top:1px solid #1a1a1a20;
  margin:16px 20px 0;
  height:0;
}

/* 手機版漢堡按鈕 */
.mobile-menu-btn {
  background:#0057B8;
  color:#fff;
  border:none;
  border-radius:6px;
  padding:10px 12px;
  display:flex;
  flex-direction:column;
  justify-content:center;
  gap:6px;
  min-width:44px;
  min-height:40px;
  cursor:pointer;
}
.burger-line {
  width:24px;
  height:2px;
  background:#fff;
  border-radius:1px;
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

/* 手機內容佈局 */
.mobile-menu-content {
  margin-top: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
}
.mobile-title-row {
  margin-top: 20px;
  width: 100%;
  text-align: left;
}
.mobile-logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #0057b8;
  display: inline-block;
  padding-left: 4px;
}

/* 手機版選單項目 */
.mobile-item {
  position:relative;
  text-decoration:none;
  color:#0057B8;
  font-weight:600;
  padding:8px 0;
  width: 100%;
  text-align: center;
}
.mobile-item:hover { color:#0071d9; }
.mobile-indicator {
  position:absolute;
  top:50%;
  right:0;
  transform:translateY(-50%);
  width:4px;
  height:20px;
  background:#0057B8;
  border-radius:2px;
  animation:slideInMobile .3s ease;
}
@keyframes slideInMobile {
  from { transform:translateY(-50%) scaleY(0) }
  to   { transform:translateY(-50%) scaleY(1) }
}

/* 會員問候文字 */
.mobile-hello {
  color:#000;
  font-size:16px;
  font-weight:500;
  width: 100%;
  text-align: center;
}

/* 手機版登出按鈕 */
.mobile-logout-btn {
  background:#0057B8;
  color:#fff;
  border:none;
  border-radius:6px;
  padding:10px 16px;
  font-size:16px;
  font-weight:600;
  cursor:pointer;
  align-self: center;
  width: 100%;
  max-width: 260px;
  margin: 8px auto 0;
  text-align: center;
}

/* RWD 控制 */
.desktop-only { display:flex; }
.mobile-only  { display:none; }

@media (max-width: 768px) {
  .navbar {
    padding:12px 16px 0;
    gap:8px;
  }

  .brand-group {
    min-width:0;
    gap:4px;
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

  .right-group {
    gap: 8px;
  }

  .ai-consult-link {
    font-size: 12px;
    padding: 4px 6px;
  }

  .mobile-menu-btn {
    flex: 0 0 auto;
  }

  .desktop-only { display:none; }
  .mobile-only  { display:flex; }

  .divider-line {
    margin-top:12px;
  }

  .mobile-menu-panel {
    width: 80%;
    max-width: 380px;
    min-width: 280px;
    box-shadow: -2px 0 12px rgba(0, 0, 0, 0.25);
  }
}

@media (max-width: 400px) {
  .navbar {
    padding:10px 12px 0;
    gap:8px;
  }
  .logo-text {
    font-size:20px;
  }
  .ai-consult-link {
    font-size:11px;
    padding:3px 5px;
  }
  .mobile-menu-btn {
    min-width:40px;
    min-height:36px;
    padding:8px 10px;
    gap:5px;
  }
  .burger-line {
    width:20px;
    height:2px;
  }
  .mobile-menu-panel {
    padding:10px 12px 12px;
    gap:12px;
    font-size:16px;
  }
  .mobile-item {
    padding:6px 0;
    font-size:16px;
  }
  .mobile-hello {
    font-size:14px;
  }
  .mobile-logout-btn {
    font-size:14px;
    padding:8px 12px;
  }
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

/* 右側面板滑入動畫 */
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
