<template>
  <!-- 頁尾區塊 -->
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
// 純展示 component，無邏輯
</script>

<style scoped>
/* 頁尾主體樣式 */
.footer {
  background: #EEEEEE;
  color: #000000;
  padding: 12px 20px;
  width: 100%;
  border-top: 1px solid #dcdcdc;
  box-sizing: border-box;
}

/* 內部容器：欄位排列 */
.footer-inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
  max-width: 1200px;
  margin: 0 auto;
}

/* 平板：中等螢幕 */
@media (min-width: 576px) {
  .footer-inner {
    font-size: 12.5px;
    gap: 6px;
  }
}

/* 桌面：大螢幕三欄橫排 */
@media (min-width: 768px) {
  .footer {
    padding: 16px 20px;
  }

  .footer-inner {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    font-size: 13px;
    gap: 20px;
  }
}

/* 大桌面：更大間距 */
@media (min-width: 1200px) {
  .footer {
    padding: 18px 40px;
  }

  .footer-inner {
    font-size: 14px;
  }
}

/* 欄位通用樣式 */
.footer-col {
  font-weight: 400;
  color: #000;
  flex-shrink: 0;
}

/* 品牌欄加粗 */
.footer-brand {
  font-weight: 700;
}

/* 聯絡資訊欄換行優化 */
.footer-contact {
  word-break: break-word;
}

/* 版權欄不換行 */
.footer-copy {
  white-space: nowrap;
}

/* 超小螢幕優化 */
@media (max-width: 480px) {
  .footer {
    padding: 10px 15px;
  }

  .footer-inner {
    font-size: 11px;
    gap: 3px;
  }

  .footer-contact {
    font-size: 10px;
    line-height: 1.3;
  }

  .footer-copy {
    white-space: normal;
    font-size: 10px;
  }
}
</style>
