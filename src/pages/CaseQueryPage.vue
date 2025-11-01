<template>
  <div class="query-page-layout">
    <main class="query-content">

      <!-- 頁面主標題 -->
      <h1 class="page-title">案件查詢內容</h1>

      <!-- 說明文字 -->
      <p class="page-desc">
        要查詢所申請之大型廢家具案件處理狀態，可以使用關鍵字進行查詢。
      </p>

      <!-- 整個淡藍外框 -->
      <section class="query-outer-box">

        <!-- 上半：搜尋區 + 結果卡片 -->
        <div class="search-block">

          <!-- 搜尋區 -->
          <div class="search-card">

            <div class="search-header-row">
              <img :src="searchIcon" alt="" class="search-icon" />
              <span class="search-title">關鍵字搜尋</span>
            </div>

            <input
                class="search-input"
                type="text"
                placeholder="請輸入關鍵字"
                v-model="keyword"
            />

            <button
                class="btn-search"
                type="button"
                @click="doSearch"
                :disabled="isSearching"
            >
              <span v-if="isSearching" class="search-spinner">⟳</span>
              {{ isSearching ? '搜尋中...' : '搜 尋' }}
            </button>
          </div>

          <!-- 案件結果卡 -->
          <div class="case-card-wrapper" v-if="hasSearchResult">
            <div class="case-card">

              <!-- 卡片 header：案件編號 + 狀態 -->
              <div class="case-card-head">
                <div class="case-id-row">
                  <span class="case-id-label">案件編號：</span>
                  <span class="case-id-value">{{ caseData.caseId || '—' }}</span>
                </div>

                <div class="status-badge">
                  {{ caseData.statusText }}
                </div>
              </div>

              <div class="case-divider-line"></div>

              <!-- 卡片 body -->
              <div class="case-body">

                <!-- 項目圖片 -->
                <div class="case-info-row top-align">
                  <div class="case-info-label">項目圖片：</div>
                  <div class="case-info-value">
                    <div v-if="caseData.photos.length === 0" class="photo-box">
                      <div class="photo-placeholder-text">範例圖片</div>
                    </div>

                    <div
                        v-else
                        class="photo-gallery"
                    >
                      <div
                          v-for="(photo, idx) in caseData.photos"
                          :key="idx"
                          class="photo-item"
                      >
                        <div class="photo-box uploaded">
                          <img
                              :src="photo.url"
                              :alt="'照片' + (idx+1)"
                              class="photo-image"
                              @error="handleImageError"
                          />
                        </div>
                        <div class="photo-label">照片 {{ idx+1 }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 申請時間 -->
                <div class="case-info-row">
                  <div class="case-info-label">案件申請時間：</div>
                  <div class="case-info-value">{{ caseData.applyTime || '—' }}</div>
                </div>

                <!-- 清運定點 -->
                <div class="case-info-row">
                  <div class="case-info-label">清運定點：</div>
                  <div class="case-info-value">{{ caseData.location || '—' }}</div>
                </div>

                <!-- 預約清運日期 -->
                <div class="case-info-row">
                  <div class="case-info-label">預約清運日期：</div>
                  <div class="case-info-value">{{ caseData.pickupDate || '—' }}</div>
                </div>

                <!-- 清運項目 -->
                <div class="case-info-row last-row">
                  <div class="case-info-label">清運項目：</div>
                  <div class="case-info-value">
                    <ul class="item-list">
                      <li
                          v-for="(item, idx) in caseData.items"
                          :key="idx"
                          class="item-line"
                      >
                        {{ item }}
                      </li>
                    </ul>
                  </div>
                </div>

                <!-- 底下按鈕列：取消 / 編輯 -->
                <div class="action-row">
                  <button
                      type="button"
                      class="btn-cancel"
                      @click="cancelCase"
                      :disabled="caseData.statusText !== '未審核'"
                  >
                    取 消
                  </button>

                  <button
                      type="button"
                      class="btn-edit"
                      @click="editCase"
                      :disabled="caseData.statusText !== '未審核'"
                  >
                    編輯
                  </button>
                </div>
              </div>

            </div> <!-- /case-card -->

            <!-- 派車進度區塊 -->
            <div class="dispatch-block">
              <div class="dispatch-header">
                <img :src="carIcon" alt="" class="dispatch-icon" />
                <span class="dispatch-title">派車進度</span>
              </div>

              <!-- 進度條列 -->
              <div class="dispatch-steps-wrapper">
                <div class="dispatch-steps" v-show="expanded">
                  <div class="dispatch-step">
                    <div
                      class="dispatch-bar"
                      :class="{ 'completed': isStepCompleted('受理通知') }"
                    ></div>
                    <div class="dispatch-label">受理通知</div>
                  </div>

                  <div class="dispatch-step">
                    <div
                      class="dispatch-bar"
                      :class="{ 'completed': isStepCompleted('出發') }"
                    ></div>
                    <div class="dispatch-label">出發</div>
                  </div>

                  <div class="dispatch-step">
                    <div
                      class="dispatch-bar"
                      :class="{ 'completed': isStepCompleted('進行中') }"
                    ></div>
                    <div class="dispatch-label">進行中</div>
                  </div>

                  <div class="dispatch-step">
                    <div
                      class="dispatch-bar"
                      :class="{ 'completed': isStepCompleted('抵達處理') }"
                    ></div>
                    <div class="dispatch-label">抵達處理</div>
                  </div>
                </div>

                <div class="dispatch-collapse-row">
                  <button
                      type="button"
                      class="btn-collapse"
                      @click="toggleExpand"
                  >
                    {{ expanded ? '收合 ▲' : '展開 ▼' }}
                  </button>
                </div>
              </div>
            </div>
          </div> <!-- /case-card-wrapper -->

        </div> <!-- /search-block -->

      </section>
    </main>
    <!-- 回到頂部按鈕 -->
    <ScrollTopButton />

    <!-- 浮動聊天機器人 -->
    <FloatingChatbot />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import searchIcon from '../assets/querypage/search.png'
import carIcon from '../assets/querypage/car.png'
/*回到頂部按鈕*/
import ScrollTopButton from "@/components/common/ScrollTopButton.vue";
/*浮動聊天機器人*/
import FloatingChatbot from "@/components/common/FloatingChatbot.vue";

/**
 * UI 狀態
 */
const keyword = ref('')
const expanded = ref(true)
const isSearching = ref(false)

/**
 * 案件搜尋資料
 */
const caseData = reactive({
  caseId: 'A2025-1101-00012',
  statusText: '未審核',
  applyTime: '2025-11-01 15:22',
  location: '台中市北區○○路123號（北區清運點）',
  pickupDate: '2025-11-03',
  applicantName: '王小明',
  phone: '0912-345-678',
  items: [
    '單人座沙發 x 2 張',
    '三人座沙發 x 1 張',
    '雙人床架(不含床墊) x 1 個'
  ],
  photos: [
    { url: '/api/uploads/photo1.jpg' },
    { url: '/api/uploads/photo2.jpg' }
  ],
  dispatchProgress: [] // 派車進度：['受理通知', '出發', '進行中', '抵達處理']
})

const hasSearchResult = ref(true) // 一開始就顯示資料

/**
 * 模擬案件資料庫（實際使用時會從後端 API 取得）
 */
const mockCaseDatabase = [
  {
    caseId: 'A2025-1101-00012',
    statusText: '未審核',
    applyTime: '2025-11-01 15:22',
    location: '台中市北區○○路123號（北區清運點）',
    pickupDate: '2025-11-03',
    applicantName: '王小明',
    phone: '0912-345-678',
    items: [
      '單人座沙發 x 2 張',
      '三人座沙發 x 1 張',
      '雙人床架(不含床墊) x 1 個'
    ],
    photos: [
      { url: '/api/uploads/photo1.jpg' },
      { url: '/api/uploads/photo2.jpg' }
    ],
    dispatchProgress: [] // 未審核，尚無派車進度
  },
  {
    caseId: 'A2025-1101-00013',
    statusText: '已排程',
    applyTime: '2025-11-01 16:30',
    location: '台中市西區民權路456號（西區清運點）',
    pickupDate: '2025-11-04',
    applicantName: '李美華',
    phone: '0923-456-789',
    items: [
      '雙人床墊 x 1 個',
      '書桌 x 1 張',
      '椅子 x 2 張'
    ],
    photos: [],
    dispatchProgress: ['受理通知'] // 已受理通知
  },
  {
    caseId: 'A2025-1101-00014',
    statusText: '處理中',
    applyTime: '2025-11-02 09:15',
    location: '台中市南區建國路789號（南區清運點）',
    pickupDate: '2025-11-05',
    applicantName: '張志強',
    phone: '0934-567-890',
    items: [
      '衣櫃 x 1 個',
      '餐桌 x 1 張'
    ],
    photos: [
      { url: '/api/uploads/photo3.jpg' }
    ],
    dispatchProgress: ['受理通知', '出發', '進行中'] // 已進行中
  },
  {
    caseId: 'A2025-1101-00015',
    statusText: '已完成',
    applyTime: '2025-10-28 14:45',
    location: '台中市東區自由路321號（東區清運點）',
    pickupDate: '2025-11-01',
    applicantName: '陳淑芬',
    phone: '0945-678-901',
    items: [
      '沙發 x 1 張',
      '茶几 x 1 個'
    ],
    photos: [],
    dispatchProgress: ['受理通知', '出發', '進行中', '抵達處理'] // 全部完成
  }
]

// 新增當前案件索引，用於瀏覽不同案件
const currentCaseIndex = ref(0)

async function doSearch() {
  console.log('doSearch 函式被呼叫了!')
  console.log('目前關鍵字:', keyword.value)

  if (isSearching.value) {
    console.log('正在搜尋中，忽略重複點擊')
    return
  }

  isSearching.value = true
  console.log('開始搜尋...')

  try {
    // 模擬 API 延遲
    await new Promise(resolve => setTimeout(resolve, 800))

    // 如果沒有輸入關鍵字，可以瀏覽所有案件（顯示第一筆）
    if (!keyword.value.trim()) {
      currentCaseIndex.value = 0
      Object.assign(caseData, mockCaseDatabase[0])
      hasSearchResult.value = true
      console.log('顸示所有案件，目前顯示第一筆:', mockCaseDatabase[0].caseId)
      return
    }

    // 搜尋邏輯：可以搜尋案件編號、申請人姓名、電話、地址關鍵字、清運項目
    const searchKeyword = keyword.value.trim().toLowerCase()

    const foundCase = mockCaseDatabase.find(caseItem => {
      // 搜尋案件編號
      if (caseItem.caseId.toLowerCase().includes(searchKeyword)) {
        return true
      }

      // 搜尋申請人姓名
      if (caseItem.applicantName && caseItem.applicantName.includes(searchKeyword)) {
        return true
      }

      // 搜尋電話號碼
      if (caseItem.phone && caseItem.phone.includes(searchKeyword)) {
        return true
      }

      // 搜尋地址關鍵字
      if (caseItem.location.includes(searchKeyword)) {
        return true
      }

      // 搜尋清運項目
      const itemsText = caseItem.items.join(' ').toLowerCase()
      if (itemsText.includes(searchKeyword)) {
        return true
      }

      return false
    })

    if (foundCase) {
      // 更新案件資料
      Object.assign(caseData, foundCase)
      hasSearchResult.value = true
      console.log('搜尋到案件:', foundCase.caseId)
    } else {
      // 沒找到案件時，顯示提示但保持介面可用
      hasSearchResult.value = true
      alert(`查無符合關鍵字「${keyword.value}」的案件`)
      // 保持目前顯示的案件不變
    }
  } catch (error) {
    console.error('搜尋錯誤:', error)
    alert('搜尋失敗，請稍後再試')
  } finally {
    isSearching.value = false
    console.log('搜尋狀態重置')
  }
}

// 新增切換案件的功能（可選）
function switchToNextCase() {
  if (currentCaseIndex.value < mockCaseDatabase.length - 1) {
    currentCaseIndex.value++
    Object.assign(caseData, mockCaseDatabase[currentCaseIndex.value])
  }
}

function switchToPrevCase() {
  if (currentCaseIndex.value > 0) {
    currentCaseIndex.value--
    Object.assign(caseData, mockCaseDatabase[currentCaseIndex.value])
  }
}

async function cancelCase() {
  if (caseData.statusText !== '未審核') {
    alert('只有「未審核」狀態的案件才能取消')
    return
  }

  const confirmed = confirm(`確定要取消案件 ${caseData.caseId} 嗎？取消後將無法復原。`)
  if (!confirmed) {
    return
  }

  try {
    console.log('取消案件', caseData.caseId)

    // 模擬 API 呼叫延遲
    await new Promise(resolve => setTimeout(resolve, 500))

    // 更新案件狀態為已取消
    caseData.statusText = '已取消'

    alert('案件已成功取消')

    // 實際情況下會呼叫後端 API：
    // const response = await fetch(`/api/cases/${caseData.caseId}/cancel`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' }
    // })
    // if (response.ok) {
    //   alert('案件已成功取消')
    //   // 重新整理頁面或導向其他頁面
    // }
  } catch (error) {
    console.error('取消案件失敗:', error)
    alert('取消案件失敗，請稍後再試')
  }
}

function editCase() {
  if (caseData.statusText !== '未審核') {
    alert('只有「未審核」狀態的案件才能編輯')
    return
  }

  console.log('編輯案件', caseData.caseId)
  // 導向到申請頁面，並帶入案件 ID 作為編輯模式
  window.location.href = `/apply?edit=${caseData.caseId}`
  // 或者使用 Vue Router (如果有設定)：
  // this.$router.push({ path: '/apply', query: { edit: caseData.caseId } })
}

function toggleExpand() {
  console.log('toggleExpand 被點擊了！目前狀態:', expanded.value)
  expanded.value = !expanded.value
  console.log('切換後狀態:', expanded.value)
}

function handleImageError(e) {
  e.target.style.display = 'none'
  e.target.parentElement.innerHTML =
      '<div class="photo-placeholder-text">圖片載入失敗</div>'
}

// 檢查特定進度步驟是否已完成
function isStepCompleted(stepName) {
  return caseData.dispatchProgress && caseData.dispatchProgress.includes(stepName)
}

// 模擬後台推送進度更新（僅用於測試）
function simulateProgressUpdate() {
  const steps = ['受理通知', '出發', '進行中', '抵達處理']
  const currentProgress = caseData.dispatchProgress || []

  // 找到下一個未完成的步驟
  const nextStepIndex = currentProgress.length

  if (nextStepIndex < steps.length) {
    caseData.dispatchProgress.push(steps[nextStepIndex])
    console.log('進度更新:', steps[nextStepIndex])
    alert(`後台通知：${steps[nextStepIndex]} 已完成`)
  } else {
    alert('所有進度已完成')
  }
}
</script>

<style scoped>
/* 全頁外層 */
.query-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}

/* 內容區寬度 */
.query-content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 20px 80px;
}

/* 標題 */
.page-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #000;
  line-height: 1.3;
  margin: 40px 0 16px;
  letter-spacing: 0.1em;
}

/* 說明文字 */
.page-desc {
  text-align: center;
  font-size: 15px;
  color: #000;
  line-height: 1.5;
  margin-bottom: 32px;
}

/* 淡藍背景外框 */
.query-outer-box {
  background-color: #D0E7FF;
  border-radius: 8px;
  padding: 32px 40px 40px;
}

/* 兩大區塊垂直排 */
.search-block {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 搜尋區卡片 */
.search-card {
  background-color: transparent;
  border: none;
  border-radius: 8px;
  padding: 20px;
  max-width: 360px;
  box-shadow: none;
}

/* 搜尋標題列 */
.search-header-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 16px;
  color: #0057B8;
  margin-bottom: 12px;
}
.search-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
}
.search-title {
  font-size: 24px;
  font-weight: 700;
  color: #0057B8;
}

/* 搜尋輸入框 */
.search-input {
  width: 100%;
  border: 1px solid #000;
  border-radius: 4px;
  padding: 6px 8px;
  font-size: 16px;
  line-height: 1.4;
  color: #000;
  margin-bottom: 12px;
}

/* 搜尋按鈕 */
.btn-search {
  width: 140px;
  height: 44px;
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  color: #fff;
  line-height: 1.2;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 16px;
  margin: 0;
  box-shadow: 0 2px 4px rgba(0, 87, 184, 0.2);
}
.btn-search:hover:not(:disabled) {
  background-color: #004494;
  border-color: #004494;
  box-shadow: 0 4px 8px rgba(0, 87, 184, 0.3);
  transform: translateY(-1px);
}
.btn-search:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(0, 87, 184, 0.2);
}
.btn-search:disabled {
  background-color: #B0BEC5;
  border-color: #B0BEC5;
  color: #ffffff;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

/* 搜尋中的旋轉動畫 */
.search-spinner {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 案件結果卡外層 */
.case-card-wrapper {
  background-color: transparent;
}

/* 案件卡片本體 */
.case-card {
  background-color: #fff;
  border-radius: 8px;/*白色圓角*/
  padding: 0;
}

/* header: 案件編號 + 狀態 */
.case-card-head {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px;
  font-size: 15px;
  line-height: 1.4;
  color: #000;
}
.case-id-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.case-id-label {
  font-weight: 500;
  color: #000;
}
.case-id-value {
  font-weight: 400;
  color: #000;
}

/* 狀態藍框 */
.status-badge {
  border: 1px solid #0057B8;
  color: #0057B8;
  background-color: #fff;
  border-radius: 2px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  padding: 6px 12px;
  white-space: nowrap;
}

/* header 和 body 之間的灰線 */
.case-divider-line {
  border-top: 1px solid #D9D9D9;
  margin: 0;
}

/* body 本體 */
.case-body {
  padding: 16px;
  font-size: 15px;
  line-height: 1.4;
  color: #000;
}

/* 單列資訊 */
.case-info-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  padding: 12px 0;
  font-size: 15px;
  line-height: 1.4;
  color: #000;
}
.last-row {
  padding-bottom: 0;
}

.top-align {
  align-items: flex-start;
}

/* 左標籤欄 */
.case-info-label {
  flex: 0 0 140px;
  font-weight: 500;
  color: #000;
  line-height: 1.4;
  text-align: left;
  font-size: 15px;
  white-space: nowrap;
}

/* 右值欄 */
.case-info-value {
  flex: 1 1 auto;
  font-weight: 400;
  color: #000;
  word-break: break-word;
  font-size: 15px;
  line-height: 1.5;
}

/* 照片顯示 */
.photo-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-start;
}
.photo-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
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
.photo-box.uploaded {
  border-color: #0057B8;
  background-color: #fff;
}
.photo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 3px;
}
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

/* 取消 / 編輯 按鈕列 */
.action-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 16px;
}
.btn-cancel {
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 4px;
  min-width: 90px;
  min-height: 40px;
  font-size: 15px;
  color: #fff;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-cancel:hover:not(:disabled) {
  filter: brightness(1.08);
}
.btn-cancel:disabled {
  background-color: #B0BEC5;
  border-color: #B0BEC5;
  color: #ffffff;
  cursor: not-allowed;
  opacity: 0.6;
}
.btn-edit {
  background-color: #fff;
  border: 1px solid #0057B8;
  border-radius: 4px;
  min-width: 90px;
  min-height: 40px;
  font-size: 15px;
  color: #0057B8;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-edit:hover:not(:disabled) {
  filter: brightness(1.08);
  background-color: #eef5ff;
}
.btn-edit:disabled {
  background-color: #f5f5f5;
  border-color: #B0BEC5;
  color: #B0BEC5;
  cursor: not-allowed;
  opacity: 0.6;
}

/* 派車進度 */
.dispatch-block {
  background-color: #fff;
  border-radius: 8px;
  margin-top: 16px;
  padding: 16px;
}
.dispatch-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 16px;
  color: #0057B8;
  margin-bottom: 16px;
  padding-left: 0;
}
.dispatch-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
}
.dispatch-title {
  font-size: 24px;
  font-weight: 700;
  color: #0057B8;
}

/* 進度條群 */
.dispatch-steps-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dispatch-steps {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
}
.dispatch-step {
  text-align: center;
  min-width: 70px;
}
.dispatch-bar {
  width: 70px;
  height: 8px;
  background-color: #D9D9D9;
  border-radius: 4px;
  margin: 0 auto 8px;
  transition: background-color 0.3s ease;
}
.dispatch-bar.completed {
  background-color: #0057B8;
}
.dispatch-label {
  font-size: 14px;
  color: #000;
  line-height: 1.2;
}

/* 收合鈕 */
.dispatch-collapse-row {
  text-align: center;
}
.btn-collapse {
  background-color: #EFEFEF;
  border: 1px solid #C0C0C0;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 14px;
  line-height: 1.2;
  color: #000;
  cursor: pointer;
}

/* RWD */
@media (max-width: 768px) {
  .query-content {
    padding: 16px 16px 60px;
  }

  .page-title {
    font-size: 28px;
    margin: 32px 0 12px;
  }

  .page-desc {
    font-size: 14px;
    margin-bottom: 24px;
  }

  .query-outer-box {
    padding: 24px 24px 32px;
  }

  .search-card {
    max-width: 100%;
  }

  .case-card-head {
    flex-direction: column;
    gap: 8px;
  }

  .case-info-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .case-info-label {
    flex: 0 0 auto;
    font-size: 14px;
    margin-bottom: 4px;
  }

  .case-info-value {
    font-size: 14px;
  }

  .dispatch-steps {
    gap: 16px;
  }

  .dispatch-step {
    min-width: 60px;
  }

  .dispatch-bar {
    width: 60px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 24px;
  }

  .dispatch-label {
    font-size: 13px;
  }

  .btn-collapse {
    font-size: 13px;
  }
}
</style>
