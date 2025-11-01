<template>
  <div class="case-page-layout">
    <main class="case-content">
      <!-- 申辦流程 -->
      <ProcessSteps :activeStep="3" />

      <!-- 頁面主標題 -->
      <h1 class="page-title">案件成立</h1>

      <!-- 淡藍外框 -->
      <section class="case-outer-box">
        <!-- 白卡內容 -->
        <div class="case-card">
          <!-- 案件編號 -->
          <div class="case-row">
            <div class="case-label">案件編號：</div>
            <div class="case-value">{{ caseInfo.caseId }}</div>
          </div>

          <div class="divider-line"></div>

          <!-- 項目圖片 -->
          <div class="case-row top-align">
            <div class="case-label">項目圖片：</div>
            <div class="case-value">
              <!-- 如果有照片就顯示照片列表 -->
              <div v-if="caseInfo.photos && caseInfo.photos.length > 0" class="photo-gallery">
                <div
                  v-for="(photo, index) in caseInfo.photos"
                  :key="photo.id"
                  class="photo-item"
                >
                  <div class="photo-box uploaded">
                    <img
                      :src="photo.url"
                      :alt="photo.name"
                      class="photo-image"
                      @error="handleImageError"
                    />
                  </div>
                  <div class="photo-label">照片 {{ index + 1 }}</div>
                </div>
              </div>
              <!-- 如果沒有照片就顯示預留框 -->
              <div v-else class="photo-box">
                <div class="photo-placeholder-text">無上傳照片</div>
              </div>
            </div>
          </div>

          <!-- 申請時間 -->
          <div class="case-row">
            <div class="case-label">案件申請時間：</div>
            <div class="case-value">{{ caseInfo.applyTime }}</div>
          </div>

          <!-- 清運定點 -->
          <div class="case-row">
            <div class="case-label">清運定點：</div>
            <div class="case-value">{{ caseInfo.location }}</div>
          </div>

          <!-- 預約清運日期 -->
          <div class="case-row">
            <div class="case-label">預約清運日期：</div>
            <div class="case-value">{{ caseInfo.pickupDate }}</div>
          </div>

          <!-- 清運項目列表 -->
          <div class="case-row last-row">
            <div class="case-label">清運項目：</div>
            <div class="case-value">
              <ul class="item-list">
                <li
                    v-for="(item, idx) in caseInfo.items"
                    :key="idx"
                    class="item-line"
                >
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- 底部主按鈕 -->
      <div class="finish-row">
        <button
            class="btn-finish-main"
            type="button"
            @click="goHome"
        >
          完 成
        </button>
      </div>
    </main>
    <!-- 回到頂部按鈕 -->
    <ScrollTopButton />

    <!-- 浮動聊天機器人 -->
    <FloatingChatbot />
  </div>
</template>

<script setup>
import ProcessSteps from '../components/common/ProcessSteps.vue'
import { reactive } from 'vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

/**
 * 假資料
 * 之後可從後端帶入 or route params
 */
const caseInfo = reactive({
  caseId: 'A2025-1101-00012',
  applyTime: '2025-11-01 15:22',
  location: '台中市北區○○路123號（北區清運點）',
  pickupDate: '2025-11-03',
  items: [
    '單人座沙發 x 2 張',
    '三人座沙發 x 1 張',
    '雙人床架(不含床墊) x 1 個'
  ],
  photos: [
    { id: 1, url: '/api/uploads/photo1.jpg', name: '沙發照片1' },
    { id: 2, url: '/api/uploads/photo2.jpg', name: '沙發照片2' },
    { id: 3, url: '/api/uploads/photo3.jpg', name: '床架照片' }
  ]
})

function goHome() {
  // 之後可改成 router.push('/') 或跳案件查詢
  window.location.href = '/'
}

function handleImageError(event) {
  // 當圖片載入失敗時，顯示預設內容
  event.target.style.display = 'none'
  event.target.parentElement.innerHTML = '<div class="photo-placeholder-text">圖片載入失敗</div>'
}
</script>

<style scoped>
/* 整頁外層 */
.case-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}

/* 內容區寬度 */
.case-content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 20px 80px;
}

/* 頁面主標題：案件成立 */
.page-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #000;
  line-height: 1.3;
  margin: 80px 0 40px;
  letter-spacing: 0.1em;
}

/* 淡藍背景大框 */
.case-outer-box {
  background-color: #DCEDFF;
  border-radius: 8px;/*藍色圓角*/
  padding: 60px 64px 60px;
}

/* 內層白卡 */
.case-card {
  background-color: #fff;
  border-radius: 8px;/*白色圓角*/
  padding: 24px 20px 24px;
  border: 1px solid #D8E6FF; /* 很淡的線 近似設計圖 */
}

/* 單列 */
.case-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  padding: 12px 0;
  font-size: 16px;
  line-height: 1.4;
  color: #000;
}

/* 最後一列不要下邊界 */
.last-row {
  padding-bottom: 0;
}

/* 讓"項目圖片"那列是上對齊 */
.top-align {
  align-items: flex-start;
}

/* 左邊標籤欄 */
.case-label {
  flex: 0 0 140px;
  font-weight: 500;
  color: #000;
  line-height: 1.4;
  text-align: left;
  font-size: 16px;
  white-space: nowrap;
}

/* 右邊值欄 */
.case-value {
  flex: 1 1 auto;
  font-weight: 400;
  word-break: break-word;
  font-size: 16px;
  color: #000;
  line-height: 1.5;
}

/* 分隔線：案件編號 下方那條 */
.divider-line {
  border-top: 1px solid #D9D9D9;
  margin: 0 0 12px 0;
}

/* 照片畫廊容器 */
.photo-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-start;
}

/* 單張照片項目 */
.photo-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

/* 照片預留框 */
.photo-box {
  width: 64px;
  height: 80px;
  border: 1px solid #C7CFDA;
  border-radius: 4px;
  background-color: #F5F7FA;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6B6B6B;
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
  overflow: hidden;
}

/* 上傳的照片框樣式 */
.photo-box.uploaded {
  border-color: #0057B8;
  background-color: #fff;
}

/* 照片圖片 */
.photo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 3px;
}

/* 照片標籤 */
.photo-label {
  font-size: 12px;
  color: #666;
  text-align: center;
  line-height: 1.2;
}

.photo-placeholder-text {
  pointer-events: none;
  user-select: none;
}

/* 清運項目列表區 */
.item-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.item-line {
  font-size: 16px;
  line-height: 1.5;
  color: #000;
  padding: 2px 0;
}

/* 底部完成按鈕區 */
.finish-row {
  margin-top: 48px;
  text-align: center;
}

/* 完成按鈕 外觀要跟主動作鈕一致 (送出申請) */
.btn-finish-main {
  width: 100%;
  max-width: 1000px;
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 6px;
  min-height: 45px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-finish-main:hover {
  filter: brightness(1.08);
}

/* ===== RWD ===== */
@media (max-width: 768px) {
  .case-content {
    padding: 16px 16px 60px;
  }

  .page-title {
    font-size: 28px;
    margin: 40px 0 32px;
  }

  .case-outer-box {
    padding: 32px 16px 32px;
  }

  .case-card {
    padding: 20px 16px;
  }

  .case-row {
    flex-direction: column;
    align-items: flex-start;
    padding: 12px 0;
  }

  .case-label {
    flex: 0 0 auto;
    font-size: 15px;
    margin-bottom: 4px;
  }

  .case-value {
    font-size: 15px;
  }

  .photo-box {
    width: 64px;
    height: 80px;
  }

  .photo-gallery {
    gap: 10px;
  }

  .photo-label {
    font-size: 11px;
  }

  .btn-finish-main {
    max-width: 100%;
    font-size: 16px;
    min-height: 44px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 24px;
    margin: 30px 0 24px;
  }
}
</style>
