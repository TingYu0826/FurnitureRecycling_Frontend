<template>
  <!-- 頁尾區塊，網站最下方的資訊列 -->
  <footer class="footer">
    <div class="footer-inner">
      <!-- 品牌名稱 -->
      <div class="footer-col footer-brand">家具回收通</div>
      <!-- 聯絡資訊 -->
      <div class="footer-col footer-contact">
        Email：recycle@gmail.com ｜ 電話：03-332-2101
      </div>
      <!-- 版權宣告 -->
      <div class="footer-col footer-copy">
        Copyright © 2025 recycle inc. 保留一切權利。
      </div>
    </div>
  </footer>
</template>

<script setup>

</script>

<style scoped>
/* ========== 頁尾根元素 ========== */
/* 歸零外距、建立 BFC（防止外距折疊）、設定背景與邊框 */
.footer {
  margin: 0;                 /* 關鍵：消除外距 */
  display: flow-root;        /* 關鍵：建立 BFC，避免外距折疊 */
  background: #EEEEEE;       /* 頁尾底色 */
  color: #000000;            /* 文字顏色 */
  padding: 12px 20px;        /* 內距 */
  width: 100%;
  border-top: 1px solid #dcdcdc; /* 頁尾上方細線 */
  box-sizing: border-box;
}

/* ========== 內層容器 ========== */
/* 垂直排列，置中，RWD 會變橫排 */
.footer-inner {
  display: flex;
  flex-direction: column;    /* 預設直向排列 */
  gap: 4px;                  /* 欄位間距 */
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
  max-width: 1200px;
  margin: 0 auto;            /* 水平置中 */
}

/* ========== 欄位樣式 ========== */
.footer-col { font-weight: 400; color: #000; flex-shrink: 0; }
.footer-brand { font-weight: 700; } /* 品牌名稱加粗 */
.footer-contact { word-break: break-word; } /* 聯絡資訊自動換行 */
.footer-copy { white-space: nowrap; } /* 版權宣告不換行 */

/* ========== RWD：平板 ========== */
@media (min-width: 576px) {
  .footer-inner { font-size: 12.5px; gap: 6px; }
}

/* ========== RWD：桌面橫排 ========== */
@media (min-width: 768px) {
  .footer { padding: 16px 20px; }
  .footer-inner {
    flex-direction: row;         /* 橫向排列 */
    justify-content: space-between;
    align-items: center;
    text-align: left;
    font-size: 13px;
    gap: 20px;
  }
}

/* ========== RWD：大桌面 ========== */
@media (min-width: 1200px) {
  .footer { padding: 18px 40px; }
  .footer-inner { font-size: 14px; }
}

/* ========== RWD：超小螢幕 ========== */
@media (max-width: 480px) {
  .footer { padding: 10px 15px; }
  .footer-inner { font-size: 11px; gap: 3px; }
  .footer-contact { font-size: 10px; line-height: 1.3; }
  .footer-copy { white-space: normal; font-size: 10px; }
}

/* 再次保險，確保外距歸零與 BFC */
.footer { margin:0; display:flow-root; }

</style>
