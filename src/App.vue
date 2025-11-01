<template>
  <div class="layout-wrapper">
    <!-- 導覽列：依登入狀態切換 -->
    <component :is="authState.isLoggedIn ? NavbarUser : NavbarGuest" />

    <main class="page-body">
      <RouterView />
    </main>

    <FooterSection />
  </div>
</template>

<script setup>
import { authState } from './stores/loginState.js'

import NavbarGuest from './components/common/NavbarGuest.vue'
import NavbarUser from './components/common/NavbarUser.vue'
import FooterSection from './components/common/Footer.vue'
</script>

<style scoped>
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

/* 導覽列是 fixed，在最上面，所以往下推 */
.page-body {
  flex: 1;
  padding-top: 72px;
  padding-bottom: 32px;
}
</style>
