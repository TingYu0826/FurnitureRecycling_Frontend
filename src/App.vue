<template>
  <!-- 頁面主結構包裹 -->
  <div class="layout-wrapper">
    <!-- 導覽列：依登入狀態切換顯示不同元件 -->
    <component :is="authState.isLoggedIn ? NavbarUser : NavbarGuest" />

    <!-- 主內容區域，根據路由顯示頁面 -->
    <main class="page-body">
      <RouterView />
    </main>

    <!-- 頁尾區塊 -->
    <FooterSection />
  </div>
</template>

<script setup>
// 匯入登入狀態管理
import { authState } from './stores/loginState.js'

// 匯入導覽列元件（訪客/使用者）
import NavbarGuest from './components/common/NavbarGuest.vue'
import NavbarUser from './components/common/NavbarUser.vue'
// 匯入頁尾元件
import FooterSection from './components/common/Footer.vue'
</script>

<style scoped>
/* 頁面主包裹區塊，設置最小高度與排版 */
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

/* 主內容區域，因導覽列固定於頂部，需往下推 */
.page-body {
  flex: 1;
  padding-top: 72px;
  padding-bottom: 32px;
}
</style>
