<template>
  <header class="navbar-wrap">
    <div class="navbar">
      <div class="brand-group">
        <RouterLink to="/" class="logo-link">
          <img src="@/assets/navbar/logo.png" alt="網站Logo" class="logo-img" />
          <span class="logo-text">家具回收通</span>
        </RouterLink>
        <RouterLink to="/ai-consult" class="ai-consult-link desktop-only">AI檢測可回收家具類型</RouterLink>
      </div>

      <!-- 桌機版選單 -->
      <nav class="menu desktop-only">
        <RouterLink to="/apply" class="menu-link" :class="{ active: $route.path === '/apply' }">
          清運申請
          <div class="indicator" v-if="$route.path === '/apply'"></div>
        </RouterLink>

        <RouterLink to="/cases" class="menu-link" :class="{ active: $route.path === '/cases' }">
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
      <button class="mobile-menu-btn mobile-only" @click="toggleMobileMenu">
        <span class="burger-line"></span>
        <span class="burger-line"></span>
        <span class="burger-line"></span>
      </button>
    </div>

    <div class="divider-line"></div>

    <!-- 手機版下拉選單 -->
    <transition name="fade">
      <nav v-if="showMobileMenu" class="mobile-menu-panel mobile-only">
        <RouterLink
            to="/ai-consult"
            class="mobile-item"
            :class="{ active: $route.path === '/ai-consult' }"
            @click="closeMobileMenu"
        >
          AI檢測可回收家具類型
          <div class="mobile-indicator" v-if="$route.path === '/ai-consult'"></div>
        </RouterLink>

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

        <button class="mobile-logout-btn" v-if="isMember" @click="handleMobileLogout">登出</button>
      </nav>
    </transition>
  </header>
</template>

<script setup>
// =========================
// 【Vue 3 Composition API】響應式資料
// =========================
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
// =========================
// 【Vue Router】RouterLink 元件與路由工具
// =========================
import { RouterLink, useRouter } from 'vue-router'
// =========================
// 【全域登入狀態】
// =========================
import { authState } from '../../stores/loginState.js'

// 本地快取的使用者資料（優先用 fr:currentUser；備援 currentUser/user）
const user = ref(null)
function readUser() {
  try {
    const rawFR = localStorage.getItem('fr:currentUser')
    const rawCurrent = localStorage.getItem('currentUser')
    const rawUser = localStorage.getItem('user')
    const raw = rawFR || rawCurrent || rawUser
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
function refresh() { user.value = readUser() }

// 更新：displayName 優先順序擴充，涵蓋 fullName/name/displayName/userName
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

// =========================
// 【響應式資料】手機選單展開狀態
// =========================
const router = useRouter()
const showMobileMenu = ref(false)
// =========================
// 【JS 方法】切換手機選單展開/收合
// =========================
function toggleMobileMenu() { showMobileMenu.value = !showMobileMenu.value }
// =========================
// 【JS 方法】關閉手機選單
// =========================
function closeMobileMenu() { showMobileMenu.value = false }
// =========================
// 【JS 方法】登出（桌機/手機共用）
// =========================
function baseLogout() {
  // 統一透過 store 的登出方法，會清空狀態並移除 localStorage 的 fr:currentUser 與 currentUser
  try { authState.logout() } catch {}
  alert('您已登出')
  router.push('/')
}
// =========================
// 【JS 方法】桌機登出
// =========================
function logout() { baseLogout() }
// =========================
// 【JS 方法】手機登出（含關閉選單）
// =========================
function handleMobileLogout() { baseLogout(); closeMobileMenu() }

onMounted(() => {
  refresh()
  window.addEventListener('storage', refresh)
})
onBeforeUnmount(() => window.removeEventListener('storage', refresh))
</script>

<style scoped>
/* ===== 外層結構 ===== */
.navbar-wrap {
  position: fixed;
  top: 0; left: 0; right: 0;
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
.logo-link{
  display:flex;
  align-items:center;
  gap:10px;
  text-decoration:none;
  white-space:nowrap;
}
.logo-img{ width:42px; height:auto; }
.logo-text{
  font-size:28px;
  font-weight:700;
  color:#0057B8;
  line-height:1.2;
}

/* 桌機版選單 */
.menu{
  display:flex;
  align-items:center;
  gap:24px;
  font-size:20px;
  font-weight:600;
}
.menu-link,.profile-link{
  position:relative;
  color:#0057B8;
  text-decoration:none;
  padding:8px 12px;
  border-radius:6px;
  transition:color .2s ease;
  white-space:nowrap;
}
.menu-link:hover,.profile-link:hover{ color:#0071d9; }

.profile-link{ color:#000; font-weight:500; font-size:18px; }
.profile-link.active{ color:#0057B8; font-weight:700; }

/* Active 指示線 */
.menu-link .indicator,.profile-link .indicator{
  position:absolute; bottom:-8px; left:50%;
  transform:translateX(-50%);
  width:80%; height:3px; background:#0057B8; border-radius:2px;
  animation:slideIn .3s ease;
}
@keyframes slideIn{ from{transform:translateX(-50%) scaleX(0)} to{transform:translateX(-50%) scaleX(1)} }

/* 登出按鈕 */
.menu-pill{
  background:#0057B8; color:#fff; border:none; border-radius:6px;
  padding:10px 16px; font-size:18px; font-weight:600; cursor:pointer;
}
.menu-pill:hover{ filter:brightness(1.05); }

/* 分隔線 */
.divider-line{ border-top:1px solid #1a1a1a20; margin:16px 20px 0; height:0; }

/* 手機版 */
.mobile-menu-btn{
  background:#0057B8; color:#fff; border:none; border-radius:6px;
  padding:10px 12px; display:flex; flex-direction:column; justify-content:center;
  gap:6px; min-width:44px; min-height:40px; cursor:pointer;
}
.burger-line{ width:24px; height:2px; background:#fff; border-radius:1px; }

.mobile-menu-panel{
  background:#fff; border-top:1px solid #1a1a1a20; border-bottom:1px solid #1a1a1a20;
  padding:12px 20px 16px; display:flex; flex-direction:column; gap:16px; font-size:18px;
}
.mobile-item{
  position:relative; text-decoration:none; color:#0057B8; font-weight:600; padding:8px 0;
}
.mobile-item:hover{ color:#0071d9; }
.mobile-indicator{
  position:absolute; top:50%; right:0; transform:translateY(-50%);
  width:4px; height:20px; background:#0057B8; border-radius:2px; animation:slideInMobile .3s ease;
}
@keyframes slideInMobile{ from{transform:translateY(-50%) scaleY(0)} to{transform:translateY(-50%) scaleY(1)} }
.mobile-hello{ color:#000; font-size:16px; font-weight:500; }
.mobile-logout-btn{
  background:#0057B8; color:#fff; border:none; border-radius:6px;
  padding:10px 16px; font-size:16px; font-weight:600; width:fit-content; cursor:pointer;
}

/* 置中對齊的 AI 檢測連結 */
.brand-group { display:flex; align-items:center; gap:10px; flex:0 0 auto; }
.ai-consult-link { font-size:14px; font-weight:600; color:#E67A00; text-decoration:none; padding:6px 10px; border:1px solid #E67A00; border-radius:6px; white-space:nowrap; margin-left:12px; }
.ai-consult-link:hover { background:#E67A00; color:#fff; }

/* RWD 控制 */
.desktop-only{ display:flex; }
.mobile-only{ display:none; }

@media (max-width: 768px){
  .navbar{ padding:12px 16px 0; gap:8px; }

  /* 讓左側 LOGO 區塊可縮放並保留文字 */
  .logo-link{
    flex: 1 1 auto;
    min-width: 0;          /* 省略號生效關鍵 */
    gap: 8px;
  }

  /* 圖示不被壓縮 */
  .logo-img{
    width: 28px;
    flex-shrink: 0;
  }

  /* 讓「家具回收通」在窄寬出現省略號而不消失 */
  .logo-text{
    font-size: 22px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    display: block;
  }

  /* 右側漢堡鈕固定寬度，不參與壓縮 */
  .mobile-menu-btn{ flex: 0 0 auto; }

  .desktop-only{ display:none; }
  .mobile-only{ display:flex; }
  .mobile-menu-panel.mobile-only{ display:flex; }
  .divider-line{ margin-top:12px; }
}

/* <=400px 再微調字級即可 */
@media (max-width: 400px){
  .navbar{ padding:10px 12px 0; gap:8px; }
  .logo-text{ font-size:20px; }
  .mobile-menu-btn{ min-width:40px; min-height:36px; padding:8px 10px; gap:5px; }
  .burger-line{ width:20px; height:2px; }
  .mobile-menu-panel{ padding:10px 12px 12px; gap:12px; font-size:16px; }
  .mobile-item{ padding:6px 0; font-size:16px; }
  .mobile-hello{ font-size:14px; }
  .mobile-logout-btn{ font-size:14px; padding:8px 12px; }
  .divider-line{ margin:10px 12px 0; }
}

/* 淡入動畫 */
.fade-enter-active,.fade-leave-active{ transition:opacity .18s ease; }
.fade-enter-from,.fade-leave-to{ opacity:0; }

</style>
