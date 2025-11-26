<template>
  <!-- 頁面主版型外層容器 -->
  <div class="layout-wrapper">
    <!-- 導覽列：依登入狀態切換顯示不同元件（NavbarUser/已登入、NavbarGuest/未登入） -->
    <component :is="authState.isLoggedIn ? NavbarUser : NavbarGuest" />
    <!--    沒帳號已登入的方式-->
<!--        <component :is="NavbarUser" />-->


    <!-- 主要內容區，RouterView 會根據路由顯示對應頁面 -->
    <main class="page-body">
      <RouterView />
    </main>

    <!-- 浮動客服機器人 -->
    <FloatingChatbot />

    <!-- 頁尾區塊 -->
    <FooterSection />
  </div>
</template>

<script setup>
// =========================
// 【全域登入狀態】
// =========================
import { authState } from './stores/loginState.js'
// =========================
// 【共用元件】導覽列（訪客/會員）、頁尾、AI 聊天機器人
// =========================
import NavbarGuest from './components/common/NavbarGuest.vue'
import NavbarUser from './components/common/NavbarUser.vue'
import FloatingChatbot from './components/common/FloatingChatbot.vue'
import FooterSection from './components/common/Footer.vue'
</script>

<style scoped>
/* ========== 外層容器：flex 直向排版，撐滿全頁 ========== */
.layout-wrapper {
  min-height: 100vh;                /* 最小高度佔滿視窗 */
  display: flex;
  flex-direction: column;           /* 直向排列：導覽列/內容/頁尾 */
  background-color: #fff;
  width: 100%;
  min-width: 0;                     /* 防止 flex 子元素溢出 */
  overflow-x: hidden;               /* 防止水平滾動 */
  box-sizing: border-box;
}

/* ========== 主要內容區，導覽列是 fixed 所以要往下推 ========== */
.page-body {
  flex: 1;                          /* 內容區自動撐開剩餘空間 */
  padding-top: 72px;                /* 預留導覽列高度 */
  padding-bottom: 32px;             /* 頁尾預留空間 */
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

/* ========== 響應式調整：不同螢幕高度調整 padding ========== */
@media (max-width: 768px) {
  .page-body {
    padding-top: 60px;
    padding-bottom: 24px;
  }
}

@media (max-width: 480px) {
  .page-body {
    padding-top: 56px;
    padding-bottom: 20px;
  }
}
</style>
