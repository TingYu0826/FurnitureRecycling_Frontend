<template>
  <!-- 申請清運資料頁面 - 用戶填寫申請表單 -->
  <div class="apply-page-layout">
    <main class="apply-content">
      <!-- 顯示申請流程步驟，當前為第2步 -->
      <ProcessSteps :activeStep="2" />

      <!-- 頁面標題 -->
      <h1 class="page-title">申請清運資料</h1>

      <section class="apply-outer-box">
        <!-- 區塊一：放置地點(必填) -->
        <div class="apply-block">
          <!-- 區塊標題區域 -->
          <div class="apply-block-header">
            <img :src="locationIcon" alt="地點圖標" class="apply-block-icon" />
            <span class="apply-block-title">
              放置地點
              <span class="important-text">（必填）</span>
            </span>
          </div>

          <!-- 表單卡片容器 -->
          <div class="apply-card">
            <!-- 台中市區域選擇 -->
            <div class="form-row-inline">
              <label class="form-label">台中市</label>
              <!-- 清運站點下拉選單，選擇時會觸發地址更新 -->
              <select class="form-select" v-model="form.stationId" @change="onStationChange">
                <option value="">請選定放置地區</option>
                <option v-for="s in stationOptions" :key="s.value" :value="s.value">
                  {{ s.label }}
                </option>
              </select>
            </div>

            <!-- 清運地址顯示區域 -->
            <div class="form-row">
              <label class="form-label">清運地址：</label>
              <!-- 未選擇地點時顯示提示文字 -->
              <div v-if="!form.address" class="address-placeholder-only">請先選擇清運地點</div>
              <!-- 已選擇地點時顯示地址 -->
              <div v-else class="address-display-only">{{ form.address }}</div>
            </div>

            <!-- 清運日期選擇 -->
            <div class="form-row-inline">
              <label class="form-label">清運日期：</label>
              <!-- 日期輸入框，限制不能選擇過去的日期 -->
              <input
                  class="form-select date-input"
                  type="date"
                  v-model="form.date"
                  @change="onDateChange"
                  :min="todayStr"
              />
            </div>

            <!-- 清運時段選擇 -->
            <div class="form-row-inline">
              <label class="form-label">清運時段：</label>
              <!-- 時段下拉選單，根據選擇的日期動態載入可用時段 -->
              <select class="form-select" v-model="form.scheduleId">
                <option value="">請選擇清運時段</option>
                <option v-for="sc in scheduleOptions" :key="sc.value" :value="sc.value">
                  {{ sc.label }}
                </option>
              </select>
            </div>

            <!-- 放置資訊摘要確認區域 -->
            <section class="confirm-summary" v-if="placementSummaryText">
              <div class="summary-box">
                <div class="summary-title">請確認放置資訊</div>
                <p class="summary-line">{{ placementSummaryText }}</p>
                <p class="summary-warning">請於選定日期當日 16:00 前完成放置。逾期不受理。</p>
              </div>
            </section>
          </div>
        </div>

        <!-- 區塊二：清運內容填寫 -->
        <div class="apply-block">
          <!-- 區塊標題區域 -->
          <div class="apply-block-header">
            <img :src="listIcon" alt="列表圖標" class="apply-block-icon" />
            <span class="apply-block-title">
              清運內容填寫
              <span class="important-text">（請依實際狀況填寫）</span>
            </span>
          </div>

          <!-- 表單卡片容器 -->
          <div class="apply-card">
            <!-- 家具選擇和數量設定區域 -->
            <div class="section-group">
              <!-- 家具類型選擇 -->
              <div class="furniture-type-section">
                <label class="form-label-bold">家具類型</label>
                <!-- 家具類型下拉選單，切換時會重置數量和檔案 -->
                <select class="form-select furniture-select" v-model="currentItem.type" @change="onFurnitureTypeChange">
                  <option value="沙發">沙發</option>
                  <option value="床架">床架</option>
                </select>
              </div>

              <!-- 動態顯示當前家具類型的所有規格選項 -->
              <div class="sofa-row" v-for="(variant, idx) in currentVariants" :key="idx">
                <!-- 家具規格資訊顯示 -->
                <div class="sofa-info">
                  <div class="sofa-name">
                    {{ variant.name }}
                    <span class="sofa-size">（{{ variant.size }}）</span>
                  </div>
                </div>

                <!-- 數量調整控制項 -->
                <div class="sofa-qty-wrapper">
                  <!-- 減少數量按鈕 -->
                  <button class="qty-btn" @click="decQty(idx)" type="button">-</button>
                  <!-- 當前數量顯示 -->
                  <div class="qty-value">{{ currentItem.qty[idx] }}</div>
                  <!-- 增加數量按鈕 -->
                  <button class="qty-btn" @click="incQty(idx)" type="button">+</button>
                  <!-- 單位顯示（沙發:張, 床架:個） -->
                  <div class="qty-unit">{{ currentItem.type === '沙發' ? '張' : '個' }}</div>
                </div>
              </div>
            </div>

            <!-- 照片上傳區域 -->
            <div class="upload-area">
              <!-- 重要提醒框 -->
              <div class="upload-hint-box">
                <p class="upload-hint-strong">重要提醒：每個家具項目需上傳一張照片</p>
                <p class="upload-hint-desc">例如：單人座沙發2張 ＋ 三人座沙發1張 = 需上傳3張照片</p>
              </div>

              <!-- 根據選擇數量顯示所需照片總數 -->
              <div class="upload-summary" v-if="getTotalPhotoCount() > 0">
                <p class="upload-summary-text">
                  根據您選擇的數量，需要上傳
                  <strong>{{ getTotalPhotoCount() }}</strong>
                  張照片
                </p>
              </div>

              <!-- 為每個有數量的家具規格顯示上傳區域 -->
              <div v-for="(variant, idx) in currentVariants" :key="idx">
                <div v-if="currentItem.qty[idx] > 0" class="individual-upload-section">
                  <!-- 該規格家具的標題 -->
                  <h4 class="upload-section-title">
                    {{ variant.name }} ({{ currentItem.qty[idx] }} {{ currentItem.type === '沙發' ? '張' : '個' }})
                  </h4>

                  <!-- 檔案上傳區域 -->
                  <div class="upload-field">
                    <!-- 上傳要求說明 -->
                    <p class="upload-note">需要上傳 {{ currentItem.qty[idx] }} 張照片（JPG格式，每張不超過5MB）</p>
                    <!-- 上傳進度顯示 -->
                    <p class="upload-status">已上傳：{{ getUploadedCount(idx) }} / {{ currentItem.qty[idx] }} 張</p>

                    <!-- 檔案選擇控制項 -->
                    <div class="upload-row">
                      <!-- 隱藏的檔案輸入框，支援多選和JPG格式限制 -->
                      <input
                          type="file"
                          :ref="el => setFileInputRef(el, idx)"
                          class="file-input"
                          @change="(e) => onFileChange(e, idx)"
                          style="display: none;"
                          multiple
                          accept="image/jpeg,image/jpg"
                      />
                      <!-- 觸發檔案選擇的按鈕 -->
                      <button type="button" class="btn-choose-file" @click="triggerFileInput(idx)">選擇照片 (可多選)</button>
                    </div>

                    <!-- 已選擇檔案的預覽列表 -->
                    <div v-if="currentItem.fileNames[idx].length > 0" class="preview-files">
                      <div v-for="(fileName, fileIdx) in currentItem.fileNames[idx]" :key="fileIdx" class="preview-file-item">
                        <span class="preview-file-name">{{ fileName }}</span>
                        <!-- 刪除單個檔案的按鈕 -->
                        <button type="button" class="remove-file-btn" @click="removeFile(idx, fileIdx)">刪除</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 未選擇任何數量時的提示 -->
              <div v-if="getTotalPhotoCount() === 0" class="no-quantity-hint">
                <p class="upload-hint-desc">請先選擇家具數量，然後上傳對應的照片</p>
              </div>

              <!-- 添加到清運列表的按鈕 -->
              <div class="add-item-row">
                <button type="button" class="btn-add-item" @click="addItem">添 加 到 已 選 家 具</button>
              </div>
            </div>

            <!-- 清運內容摘要確認區域 -->
            <section class="confirm-summary" v-if="itemSummaryText">
              <div class="summary-box">
                <div class="summary-title">請確認清運內容</div>
                <p class="summary-line">{{ itemSummaryText }}</p>
                <p class="summary-warning">每一種家具都需提供對應數量的清楚照片。未上傳或與數量不符，市府將不受理。</p>
              </div>
            </section>

            <!-- 已添加項目列表區域 -->
            <div class="added-list-wrapper">
              <!-- 列表標題，顯示已添加項目數量 -->
              <div class="added-list-header">已添加項目({{ addedItems.length }})</div>
              <div class="added-list-box">
                <!-- 空狀態提示 -->
                <div v-if="addedItems.length === 0" class="empty-text">尚未添加任何項目</div>
                <!-- 已添加項目列表 -->
                <ul v-else class="added-list-ul">
                  <li v-for="(it, i) in addedItems" :key="i" class="added-item-row">
                    <!-- 項目摘要文字 -->
                    <div class="added-item-text">{{ it.catalogItem.type }}：{{ it.qtySummary }}</div>
                    <!-- 刪除項目按鈕 -->
                    <button class="added-remove-btn" type="button" @click="removeItem(i)">刪除</button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部操作按鈕區域 -->
        <div class="action-row bottom-action-row">
          <!-- 返回上一步按鈕 -->
          <button class="primary-solid-btn" type="button" @click="goBack">返回上一步</button>
          <!-- 重新填寫按鈕，會清空所有表單內容 -->
          <button class="primary-outline-btn" type="button" @click="resetForm">重新填寫</button>
        </div>

        <!-- 提交申請區域 -->
        <div class="submit-row">
          <!-- 主要提交按鈕 -->
          <button class="btn-submit-main" type="button" @click="submitApplication">送 出 申 請</button>
          <!-- 回到頂部按鈕組件 -->
          <ScrollTopButton />
          <!-- 浮動聊天機器人組件 -->
          <FloatingChatbot />
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
// Vue 核心功能導入
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// 組件導入
import ProcessSteps from '../components/common/ProcessSteps.vue'  // 流程步驟組件
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'  // 回到頂部按鈕
import FloatingChatbot from '@/components/common/FloatingChatbot.vue'  // 浮動聊天機器人

// 圖片資源導入
import locationIcon from '../assets/applicationpage/location.png'  // 地點圖標
import listIcon from '../assets/applicationpage/list.png'  // 列表圖標

// API 服務導入
import { createApplication } from '@/api/applications.js'  // 建立申請單 API
import { fetchStations, fetchSchedulesByDate } from '@/api/publicLookup.js'  // 公開查詢 API
import { fetchStationDetail } from '@/api/stations.js'  // 站點詳細資訊 API

// 路由實例
const router = useRouter()

// 響應式資料定義
const stationOptions = ref([])  // 清運站點選項列表
const scheduleOptions = ref([])  // 清運時段選項列表
const fileInputRefs = ref([])  // 檔案輸入框的 DOM 參考
const todayStr = new Date().toISOString().slice(0,10)  // 今天日期字串，用於限制日期選擇

// 申請表單主要資料
const form = reactive({
  userId: '11111111-2222-3333-4444-555555555555',  // 用戶ID（固定值）
  stationId: '',  // 選擇的清運站點ID
  address: '',  // 清運地址（根據站點自動填入）
  date: '',  // 選擇的清運日期
  scheduleId: ''  // 選擇的清運時段ID
})

// 當前正在編輯的家具項目資料
const currentItem = reactive({
  type: '沙發',  // 家具類型，預設為沙發
  qty: [0, 0, 0],  // 各規格的數量陣列
  files: [[], [], []],  // 各規格上傳的檔案陣列
  fileNames: [[], [], []]  // 各規格上傳的檔案名稱陣列
})

// 已添加到清運列表的項目
const addedItems = ref([])

// 沙發規格定義
const sofaVariants = [
  { name: '單人座沙發', size: '0.90 x 0.85 x 0.90 m', type: '沙發', catalogId: 1 },
  { name: '雙人座沙發', size: '1.60 x 0.85 x 0.90 m', type: '沙發', catalogId: 2 },
  { name: '三人座沙發', size: '2.00 x 0.90 x 0.90 m', type: '沙發', catalogId: 3 }
]

// 床架規格定義
const bedVariants = [
  { name: '單人床架 不含床墊', size: '0.90 x 1.88 x 0.45 m', type: '床架', catalogId: 4 },
  { name: '雙人床架 不含床墊', size: '1.50 x 1.88 x 0.45 m', type: '床架', catalogId: 5 }
]

// 計算屬性：根據當前選擇的家具類型返回對應的規格列表
const currentVariants = computed(() =>
    currentItem.type === '沙發' ? sofaVariants : currentItem.type === '床架' ? bedVariants : []
)

/**
 * 家具類型變更處理函數
 * 當用戶切換家具類型時，重置數量和檔案資料
 */
function onFurnitureTypeChange() {
  if (currentItem.type === '沙發') {
    // 沙發有3種規格
    currentItem.qty = [0, 0, 0]
    currentItem.files = [[], [], []]
    currentItem.fileNames = [[], [], []]
  } else {
    // 床架有2種規格
    currentItem.qty = [0, 0]
    currentItem.files = [[], []]
    currentItem.fileNames = [[], []]
  }
}

/**
 * 組件掛載時的初始化邏輯
 * 載入清運站點選項
 */
onMounted(async () => {
  try {
    const resStations = await fetchStations()
    stationOptions.value = resStations.data || []
  } catch (e) {
    console.error('取得站點下拉失敗', e)
  }
})

/**
 * 清運站點變更處理函數
 * 當用戶選擇清運站點時，自動載入該站點的地址資訊
 */
async function onStationChange() {
  form.address = ''  // 重置地址
  if (!form.stationId) return

  try {
    const res = await fetchStationDetail(form.stationId)
    form.address = res.data?.address || ''
  } catch (e) {
    console.error('取得站點詳細失敗', e)
  }
}

/**
 * 清運日期變更處理函數
 * 當用戶選擇日期時，載入該日期可用的清運時段
 */
async function onDateChange() {
  form.scheduleId = ''  // 重置時段選擇
  scheduleOptions.value = []  // 清空時段選項
  if (!form.date) return

  try {
    const resSch = await fetchSchedulesByDate(form.date)
    scheduleOptions.value = resSch.data || []
  } catch (e) {
    console.error('取得班表失敗', e)
  }
}

/**
 * 計算屬性：放置資訊摘要文字
 * 根據用戶選擇的站點、日期、時段生成確認文字
 */
const placementSummaryText = computed(() => {
  if (!form.date || !form.stationId || !form.scheduleId) return ''

  const stationObj = stationOptions.value.find(s => s.value === form.stationId)
  const stationLabel = stationObj ? stationObj.label : form.stationId
  const scheduleObj = scheduleOptions.value.find(sc => sc.value === form.scheduleId)
  const scheduleLabel = scheduleObj ? scheduleObj.label : ''
  return scheduleLabel
      ? `於 ${form.date} ${scheduleLabel} 請將家具放置於「${stationLabel}」。`
      : `於 ${form.date} 請將家具放置於「${stationLabel}」。`
})

// 數量控制函數
/**
 * 增加指定規格的家具數量
 * @param {number} idx - 家具規格索引
 */
function incQty(idx) {
  currentItem.qty[idx]++
}

/**
 * 減少指定規格的家具數量
 * 當數量減少時，同時移除多餘的檔案
 * @param {number} idx - 家具規格索引
 */
function decQty(idx) {
  if (currentItem.qty[idx] > 0) {
    currentItem.qty[idx]--
    const targetCount = currentItem.qty[idx]
    // 如果上傳的檔案數量超過新的數量要求，裁剪多餘的檔案
    if (currentItem.files[idx] && currentItem.files[idx].length > targetCount) {
      currentItem.files[idx] = currentItem.files[idx].slice(0, targetCount)
      currentItem.fileNames[idx] = currentItem.fileNames[idx].slice(0, targetCount)
    }
  }
}

// 計算和檔案處理相關的工具函數
/**
 * 計算所需上傳的照片總數
 * @returns {number} 總照片數量
 */
function getTotalPhotoCount() {
  return currentItem.qty.reduce((t, q) => t + q, 0)
}

/**
 * 獲取指定規格已上傳的檔案數量
 * @param {number} idx - 家具規格索引
 * @returns {number} 已上傳檔案數量
 */
function getUploadedCount(idx) {
  return currentItem.files[idx] ? currentItem.files[idx].length : 0
}

/**
 * 設定檔案輸入框的 DOM 參考
 * @param {HTMLElement} el - 檔案輸入框元素
 * @param {number} idx - 家具規格索引
 */
function setFileInputRef(el, idx) {
  if (el) fileInputRefs.value[idx] = el
}

/**
 * 觸發檔案選擇對話框
 * @param {number} idx - 家具規格索引
 */
function triggerFileInput(idx) {
  if (fileInputRefs.value[idx]) fileInputRefs.value[idx].click()
}

/**
 * 檔案選擇變更處理函數
 * 處理用戶選擇的檔案，進行格式和大小驗證
 * @param {Event} e - 檔案輸入事件
 * @param {number} idx - 家具規格索引
 */
function onFileChange(e, idx) {
  const files = Array.from(e.target.files || [])
  const requiredCount = currentItem.qty[idx]
  if (files.length === 0) return

  // 如果選擇的檔案數量超過需求，提醒用戶並只保留前N個檔案
  if (files.length > requiredCount) {
    alert(`此項目只需要 ${requiredCount} 張照片，您選擇了 ${files.length} 張，將只保留前 ${requiredCount} 張`)
  }
  const selectedFiles = files.slice(0, requiredCount)

  const validFiles = []
  const validFileNames = []

  // 逐個驗證檔案格式和大小
  for (let file of selectedFiles) {
    // 檢查檔案格式是否為 JPG
    if (!file.type.match(/^image\/(jpeg|jpg)$/)) {
      alert(`檔案 "${file.name}" 不是JPG格式，將被忽略`)
      continue
    }
    // 檢查檔案大小是否超過 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert(`檔案 "${file.name}" 超過5MB限制，將被忽略`)
      continue
    }
    validFiles.push(file)
    validFileNames.push(file.name)
  }

  // 確保陣列已初始化
  if (!currentItem.files[idx]) currentItem.files[idx] = []
  if (!currentItem.fileNames[idx]) currentItem.fileNames[idx] = []

  // 更新檔案和檔案名稱陣列
  currentItem.files[idx] = validFiles
  currentItem.fileNames[idx] = validFileNames
}

/**
 * 移除指定的檔案
 * @param {number} idx - 家具規格索引
 * @param {number} fileIdx - 檔案在陣列中的索引
 */
function removeFile(idx, fileIdx) {
  if (currentItem.files[idx] && currentItem.fileNames[idx]) {
    currentItem.files[idx].splice(fileIdx, 1)
    currentItem.fileNames[idx].splice(fileIdx, 1)
  }
}

/**
 * 添加當前編輯的家具項目到清運列表
 * 執行數量和檔案數量的驗證，通過後將項目加入已選列表
 */
function addItem() {
  // 檢查是否至少選擇了一個家具的數量
  const hasQuantity = currentItem.qty.some(qty => qty > 0)
  if (!hasQuantity) {
    alert('請至少選擇一個家具的數量')
    return
  }

  // 驗證每個有數量的規格都有對應數量的照片
  for (let i = 0; i < currentItem.qty.length; i++) {
    const required = currentItem.qty[i]
    const uploaded = getUploadedCount(i)
    if (required > 0 && uploaded !== required) {
      const variantName = currentVariants.value[i].name
      alert(`${variantName} 需要上傳 ${required} 張照片，但您只上傳了 ${uploaded} 張`)
      return
    }
  }

  // 生成項目摘要和後端資料結構
  const summaryParts = []
  const unit = currentItem.type === '沙發' ? '張' : '個'
  const itemsForThisGroup = []

  currentVariants.value.forEach((variant, idx) => {
    const count = currentItem.qty[idx]
    if (count > 0) {
      // 添加到摘要文字
      summaryParts.push(`${variant.name} x ${count} ${unit}`)

      // 生成照片 URL（這裡使用示例 URL，實際應用中需要上傳到伺服器）
      const photoUrls = (currentItem.fileNames[idx] || []).map(n => `https://example.com/${encodeURIComponent(n)}`)
      if (photoUrls.length === 0) photoUrls.push('https://example.com/demo.jpg')

      // 構建後端需要的項目資料結構
      itemsForThisGroup.push({
        itemId: variant.catalogId,
        itemName: variant.name,
        quantity: count,
        photos: photoUrls
      })
    }
  })

  // 將組裝好的項目資料加入已選列表
  addedItems.value.push({
    qtySummary: summaryParts.join('，'),  // 顯示用的摘要文字
    catalogItem: { type: currentItem.type },  // 家具類型資訊
    backendItems: itemsForThisGroup  // 後端 API 需要的資料
  })

  // 重置當前編輯項目的資料
  onFurnitureTypeChange()
}

/**
 * 從已選列表中移除指定項目
 * @param {number} index - 要移除的項目索引
 */
function removeItem(index) {
  addedItems.value.splice(index, 1)
}

/**
 * 計算屬性：已選項目的摘要文字
 * 將所有已添加的項目按家具類型分組並生成摘要文字
 */
const itemSummaryText = computed(() => {
  if (addedItems.value.length === 0) return ''

  // 按家具類型分組
  const grouped = {}
  addedItems.value.forEach(group => {
    const typeName = group.catalogItem?.type || '項目'
    if (!grouped[typeName]) grouped[typeName] = []
    grouped[typeName].push(group.qtySummary)
  })
  // 將分組結果組裝成顯示文字
  return Object.entries(grouped).map(([typeName, arr]) => `${typeName}：${arr.join('，')}`).join('；')
})

/**
 * 提交申請函數
 * 驗證表單完整性並調用 API 建立申請單，成功後跳轉到成案頁面
 */
async function submitApplication() {
  // 表單完整性驗證
  if (!form.stationId) { alert('請選擇放置地區'); return }
  if (!form.date)      { alert('請選擇清運日期'); return }
  if (!form.scheduleId){ alert('請選擇清運時段'); return }
  if (addedItems.value.length === 0) { alert('請至少添加一項家具到清運列表'); return }
  if (form.date < todayStr) { alert('清運日期不得早於今天'); return }

  // 整理所有家具項目和計算總數量
  const allFurnitureItems = addedItems.value.flatMap(g => g.backendItems)
  const totalItemsCount = allFurnitureItems.reduce((sum, fi) => sum + (fi.quantity || 0), 0)

  // 構建提交給後端的資料結構
  const payload = {
    userId: form.userId,
    stationId: form.stationId,
    scheduleId: form.scheduleId,
    requestedDate: form.date,
    totalItems: totalItemsCount,
    totalVolumeM3: 0,  // 體積計算（目前固定為0）
    suggestedVehicle: 'FLATBED',  // 建議車型
    status: 'SUBMITTED',  // 申請狀態
    items: allFurnitureItems,
    // 備援欄位（使用底線命名風格）
    user_id: form.userId,
    station_id: form.stationId,
    schedule_id: form.scheduleId,
    requested_date: form.date
  }

  console.log('送出申請 payload:', payload)

  try {
    // 調用建立申請 API
    const data = await createApplication(payload)
    console.log('建立申請回應:', data)

    const appId = data.applicationId || data.id
    if (!appId) {
      alert('後端回應缺少申請單編號')
      return
    }

    // 暫存申請草稿資料供成案頁面顯示
    const stationLabel = (stationOptions.value.find(s => s.value === form.stationId)?.label) || form.stationId
    const scheduleLabel = (scheduleOptions.value.find(s => s.value === form.scheduleId)?.label) || ''
    const draft = {
      stationId: form.stationId,
      stationLabel,
      address: form.address || '',
      requestedDate: form.date,
      scheduleId: form.scheduleId,
      scheduleLabel,
      items: payload.items || []
    }
    sessionStorage.setItem(`caseDraft:${appId}`, JSON.stringify(draft))

    // 記住最後建立的申請編號
    sessionStorage.setItem('lastAppId', appId)

    // 跳轉到成案頁面
    router.push(`/case-created/${appId}`)
  } catch (err) {
    console.error('提交失敗:', err?.response?.status, err?.response?.data || err)
    alert('申請送出失敗。請到 Network 檢查 /api/applications 的 Response，提供給後端排查。')
  }
}

/**
 * 返回上一頁函數
 * 使用瀏覽器的歷史記錄返回上一頁
 */
function goBack() {
  window.history.back()
}

/**
 * 重置表單函數
 * 清空所有表單資料，回到初始狀態
 */
function resetForm() {
  // 重置基本表單資料
  form.stationId = ''
  form.address = ''
  form.date = ''
  form.scheduleId = ''

  // 重置當前編輯項目資料
  currentItem.type = '沙發'
  currentItem.qty = [0, 0, 0]
  currentItem.files = [[], [], []]
  currentItem.fileNames = [[], [], []]

  // 清空已添加項目列表
  addedItems.value = []
}
</script>

<style scoped>
/* === 頁面整體布局樣式 === */
.apply-page-layout{background:#ffffff;font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#1a1a1a;line-height:1.5}
.apply-content{max-width:900px;width:100%;margin:0 auto;padding:20px 20px 80px}
.page-title{text-align:center;font-size:32px;font-weight:700;color:#000;line-height:1.3;margin:80px 0 40px;letter-spacing:.1em}

/* === 主要容器樣式 === */
.apply-outer-box{background-color:#DCEDFF;border:1px solid #DCEDFF;border-radius:8px;padding:40px 64px 56px}
.apply-block+.apply-block{margin-top:32px}

/* === 區塊標題樣式 === */
.apply-block-header{display:flex;align-items:center;flex-wrap:wrap;font-size:18px;font-weight:700;color:#000;margin-bottom:12px}
.apply-block-icon{width:60px;height:60px;object-fit:contain;margin-right:8px}
.apply-block-title{font-size:24px;font-weight:700;color:#0057B8}
.important-text{color:#E67A00;font-weight:700}

/* === 表單卡片樣式 === */
.apply-card{background-color:#fff;border-radius:8px;padding:16px 20px 24px}

/* === 表單控制項樣式 === */
.form-row{display:flex;flex-direction:column;margin-bottom:16px;gap:8px}
.form-row-inline{display:flex;flex-wrap:wrap;align-items:center;margin-bottom:16px;gap:8px 12px}
.form-label,.form-label-bold{font-size:18px;font-weight:700;color:#000;line-height:1.4}
.form-label-bold{margin-bottom:8px;display:inline-block}
.form-select,.date-input{border:1px solid #000;border-radius:2px;padding:6px 8px;font-size:18px;line-height:1.4;min-width:180px;background-color:#fff;color:#000}
.furniture-select{min-width:120px;max-width:200px;text-align:center}

/* === 地址顯示樣式 === */
.address-placeholder-only{font-size:15px;line-height:1.4;color:#666;padding:6px 0}
.address-display-only{font-size:15px;line-height:1.4;color:#000;padding:6px 0;font-weight:500}

/* === 摘要確認區域樣式 === */
.confirm-summary{margin-top:16px;margin-bottom:24px}
/* === 摘要確認區域樣式 === */
.confirm-summary{margin-top:16px;margin-bottom:24px}
.summary-box{background-color:#FFF6E0;border:1px solid #FFC772;border-radius:4px;padding:16px;font-size:15px;line-height:1.5;color:#000}
.summary-title{font-weight:700;color:#E67A00;margin-bottom:8px;font-size:16px}
.summary-line{margin:0 0 8px 0;white-space:pre-line;color:#000}
.summary-warning{margin:0;color:#E67A00;font-weight:700;font-size:14px}

/* === 家具選擇區域樣式 === */
.section-group{margin-bottom:24px}
.furniture-type-section{margin-bottom:16px;display:flex;flex-direction:column;gap:8px}

/* === 家具規格和數量控制樣式 === */
.sofa-row{display:flex;flex-wrap:wrap;align-items:center;padding:12px 0;border-top:1px solid #ccc;min-height:50px}
.sofa-row:first-of-type{border-top:1px solid #000}
.sofa-info{flex:1 1 300px;font-size:18px;line-height:1.4;min-width:250px;word-wrap:break-word;display:flex;align-items:center}
.sofa-name{font-weight:700;color:#000;white-space:normal}
.sofa-name .sofa-size{font-size:18px;color:#000;font-weight:normal;white-space:normal}
.sofa-qty-wrapper{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;min-width:160px;font-size:18px;font-weight:600}
.qty-btn{border:1px solid #000;background-color:#fff;border-radius:2px;min-width:28px;height:28px;font-size:18px;line-height:1;cursor:pointer}
.qty-value{min-width:24px;text-align:center;font-size:18px;font-weight:700}
.qty-unit{font-size:18px;font-weight:700;color:#000}

/* === 檔案上傳區域樣式 === */
.upload-area{border-top:1px solid #ccc;padding-top:16px;margin-top:8px}
.upload-hint-box{background-color:#E8F2FF;border:1px solid #DCEDFF;border-radius:4px;padding:12px 16px;margin-bottom:16px;font-size:14px;line-height:1.4}
.upload-hint-strong{font-weight:700;color:#000}
.upload-hint-desc{color:#000}
.upload-field{font-size:14px;color:#000;line-height:1.5;margin-bottom:16px}
.upload-note{margin-bottom:8px;font-weight:700;color:#000}
.upload-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.file-input{max-width:220px;font-size:14px}

/* === 按鈕樣式 === */
.btn-choose-file{background-color:#0057B8;border:1px solid #0057B8;border-radius:6px;min-height:44px;padding:0 16px;color:#fff;font-size:16px;font-weight:500;line-height:1.2;cursor:pointer;transition:filter .2s}
.btn-choose-file:hover{filter:brightness(1.08)}
.preview-file-name{margin-top:8px;font-size:14px;color:#000}
.add-item-row{margin-top:16px;text-align:center}
.btn-add-item{width:100%;max-width:1200px;background-color:#0057B8;border:1px solid #0057B8;border-radius:6px;min-height:50px;color:#fff;font-size:16px;font-weight:500;line-height:1.2;cursor:pointer;transition:filter .2s}
.btn-add-item:hover{filter:brightness(1.08)}

/* === 已添加項目列表樣式 === */
.added-list-wrapper{border-top:1px solid #ccc;margin-top:24px;padding-top:16px}
.added-list-header{font-size:15px;font-weight:700;color:#000;margin-bottom:8px}
.added-list-box{background-color:#F8FBFF;border:1px solid #DCEDFF;border-radius:4px;padding:24px 16px;text-align:center}
.empty-text{color:#888;font-size:15px}
.added-list-ul{list-style:none;padding:0;margin:0;text-align:left}
.added-item-row{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #ddd;padding:8px 0;font-size:15px;color:#000}
.added-item-text{flex:1;padding-right:12px}

/* === 刪除按鈕樣式 === */
.added-remove-btn{background:transparent;border:1px solid #dc3545;border-radius:2px;font-size:14px;padding:4px 8px;cursor:pointer;line-height:1.2;color:#dc3545}
.added-remove-btn:hover{background-color:#dc3545;color:#fff}
.remove-file-btn{background:transparent;border:1px solid #dc3545;border-radius:2px;font-size:14px;padding:4px 8px;cursor:pointer;line-height:1.2;color:#dc3545;margin-left:8px}
.remove-file-btn:hover{background-color:#dc3545;color:#fff}

/* === 底部操作區域樣式 === */
.bottom-action-row{margin-top:40px}
.action-row{display:flex;flex-wrap:wrap;gap:24px;justify-content:center}
.primary-solid-btn{min-width:220px;background-color:#0057B8;color:#fff;border:1px solid #0057B8;border-radius:6px;font-size:16px;font-weight:500;line-height:50px;cursor:pointer;transition:filter .2s}
.primary-outline-btn{min-width:240px;background-color:#fff;color:#0057B8;border:1px solid #0057B8;border-radius:6px;font-size:16px;font-weight:500;line-height:50px;cursor:pointer;transition:filter .2s}
.primary-solid-btn:hover,.primary-outline-btn:hover{filter:brightness(1.08)}

/* === 提交區域樣式 === */
.submit-row{text-align:center;margin-top:32px}
.btn-submit-main{width:100%;max-width:500px;background-color:#0057B8;border:1px solid #0057B8;border-radius:6px;min-height:50px;color:#fff;font-size:18px;font-weight:600;transition:filter .2s}
.btn-submit-main:hover{filter:brightness(1.08)}

/* === 響應式設計 - 平板 === */
@media (max-width:768px){
  .apply-content{padding:16px 16px 60px}
  .page-title{font-size:28px;margin:40px 0 32px}
  .btn-add-item,.btn-submit-main,.primary-solid-btn,.primary-outline-btn{min-width:160px;font-size:15px;line-height:44px;min-height:44px}
  .action-row{gap:16px}
}

/* === 響應式設計 - 手機 === */
@media (max-width:480px){
  .page-title{font-size:24px;margin:30px 0 24px}
  .action-row{flex-direction:column;gap:12px}
  .primary-solid-btn,.primary-outline-btn{min-width:100%;font-size:14px;line-height:44px}
  .btn-submit-main{max-width:100%;font-size:16px}
}
</style>
