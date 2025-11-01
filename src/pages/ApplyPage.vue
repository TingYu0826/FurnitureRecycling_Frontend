<template>
  <div class="apply-page-layout">
    <main class="apply-content">
      <!-- ===== 申辦流程 (共用元件) ===== -->
      <ProcessSteps :activeStep="2" />

      <!-- 頁面主標題 -->
      <h1 class="page-title">申請清運資料</h1>

      <!-- ===== 整個淡藍大框（form 區） ===== -->
      <section class="apply-outer-box">

        <!-- 區塊一：放置地點(必填) -->
        <div class="apply-block">
          <div class="apply-block-header">
            <img :src="locationIcon" alt="" class="apply-block-icon" />
            <span class="apply-block-title">
              放置地點
              <span class="important-text">（必填）</span>
            </span>
          </div>

          <div class="apply-card">
            <!-- 城市 + 放置地區 -->
            <div class="form-row-inline">
              <label class="form-label">
                台中市
              </label>

              <select
                  class="form-select"
                  v-model="form.placeArea"
                  @change="onAreaChange"
              >
                <option value="">請選定放置地區</option>
                <option value="北區">北區</option>
                <option value="西區">西區</option>
                <option value="南區">南區</option>
              </select>
            </div>

            <!-- 清運地址 -->
            <div class="form-row">
              <label class="form-label">
                清運地址：
              </label>

              <!-- 狀態1：還沒選地區 -> 顯示灰字、沒有框 -->
              <div
                  v-if="!form.address"
                  class="address-placeholder-only"
              >
                請先選擇清運地點
              </div>

              <!-- 狀態2：選了地區 -> 顯示地址文字 (不要input框) -->
              <div
                  v-else
                  class="address-display-only"
              >
                {{ form.address }}
              </div>
            </div>

            <!-- 清運日期 -->
            <div class="form-row-inline">
              <label class="form-label">
                清運日期：
              </label>

              <!-- 原生 date picker -->
              <input
                  class="form-select date-input"
                  type="date"
                  v-model="form.date"
              />
            </div>
          </div>
        </div>

        <!-- 區塊二：清運內容填寫（請依實際狀況填寫） -->
        <div class="apply-block">
          <div class="apply-block-header">
            <img :src="listIcon" alt="" class="apply-block-icon" />
            <span class="apply-block-title">
              清運內容填寫
              <span class="important-text">（請依實際狀況填寫）</span>
            </span>
          </div>

          <div class="apply-card">
            <!-- 家具類型 + 數量 -->
            <div class="section-group">
              <div class="furniture-type-section">
                <label class="form-label-bold">家具類型</label>

                <select
                    class="form-select furniture-select"
                    v-model="currentItem.type"
                    @change="onFurnitureTypeChange"
                >
                  <option value="沙發">沙發</option>
                  <option value="床架">床架</option>
                </select>
              </div>

              <!-- 家具選項與數量 -->
              <div
                  class="sofa-row"
                  v-for="(variant, idx) in currentVariants"
                  :key="idx"
              >
                <div class="sofa-info">
                  <div class="sofa-name">
                    {{ variant.name }}
                    <span class="sofa-size">（{{ variant.size }}）</span>
                  </div>
                </div>

                <div class="sofa-qty-wrapper">
                  <button
                      class="qty-btn"
                      @click="decQty(idx)"
                      type="button"
                  >-</button>

                  <div class="qty-value">{{ currentItem.qty[idx] }}</div>

                  <button
                      class="qty-btn"
                      @click="incQty(idx)"
                      type="button"
                  >+</button>

                  <div class="qty-unit">
                    {{ currentItem.type === '沙發' ? '張' : '個' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 上傳照片提示＋選檔 -->
            <div class="upload-area">
              <div class="upload-hint-box">
                <p class="upload-hint-strong">
                  重要提醒：每個家具項目需上傳一張照片
                </p>
                <p class="upload-hint-desc">
                  例如：單人座沙發2張 ＋ 三人座沙發1張 = 需上傳3張照片
                </p>
              </div>

              <!-- 計算需要上傳的照片總數 -->
              <div
                  class="upload-summary"
                  v-if="getTotalPhotoCount() > 0"
              >
                <p class="upload-summary-text">
                  根據您選擇的數量，需要上傳
                  <strong>{{ getTotalPhotoCount() }}</strong>
                  張照片
                </p>
              </div>

              <!-- 為每個有數量的家具項目顯示上傳區域 -->
              <div
                  v-for="(variant, idx) in currentVariants"
                  :key="idx"
              >
                <div
                    v-if="currentItem.qty[idx] > 0"
                    class="individual-upload-section"
                >
                  <h4 class="upload-section-title">
                    {{ variant.name }}
                    ({{ currentItem.qty[idx] }} {{ currentItem.type === '沙發' ? '張' : '個' }})
                  </h4>

                  <div class="upload-field">
                    <p class="upload-note">
                      需要上傳
                      {{ currentItem.qty[idx] }}
                      張照片（JPG格式，每張不超過5MB）
                    </p>

                    <!-- 顯示已上傳的照片數量 -->
                    <p class="upload-status">
                      已上傳：{{ getUploadedCount(idx) }} /
                      {{ currentItem.qty[idx] }} 張
                    </p>

                    <div class="upload-row">
                      <input
                          type="file"
                          :ref="el => setFileInputRef(el, idx)"
                          class="file-input"
                          @change="(e) => onFileChange(e, idx)"
                          style="display: none;"
                          multiple
                          accept="image/jpeg,image/jpg"
                      />
                      <button
                          type="button"
                          class="btn-choose-file"
                          @click="triggerFileInput(idx)"
                      >
                        選擇照片 (可多選)
                      </button>
                    </div>

                    <!-- 顯示已選擇的文件 -->
                    <div
                        v-if="currentItem.fileNames[idx].length > 0"
                        class="preview-files"
                    >
                      <div
                          v-for="(fileName, fileIdx) in currentItem.fileNames[idx]"
                          :key="fileIdx"
                          class="preview-file-item"
                      >
                        <span class="preview-file-name">{{ fileName }}</span>
                        <button
                            type="button"
                            class="remove-file-btn"
                            @click="removeFile(idx, fileIdx)"
                        >
                          刪除
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 如果沒有選擇數量則顯示提示 -->
              <div
                  v-if="getTotalPhotoCount() === 0"
                  class="no-quantity-hint"
              >
                <p class="upload-hint-desc">
                  請先選擇家具數量，然後上傳對應的照片
                </p>
              </div>

              <div class="add-item-row">
                <button
                    type="button"
                    class="btn-add-item"
                    @click="addItem"
                >
                  添 加 到 已 選 家 具
                </button>
              </div>
            </div>

            <!-- 已添加項目列表 -->
            <div class="added-list-wrapper">
              <div class="added-list-header">
                已添加項目({{ addedItems.length }})
              </div>

              <div class="added-list-box">
                <div
                    v-if="addedItems.length === 0"
                    class="empty-text"
                >
                  尚未添加任何項目
                </div>

                <ul v-else class="added-list-ul">
                  <li
                      v-for="(it, i) in addedItems"
                      :key="i"
                      class="added-item-row"
                  >
                    <div class="added-item-text">
                      {{ it.type }}：{{ it.qtySummary }}
                    </div>

                    <button
                        class="added-remove-btn"
                        type="button"
                        @click="removeItem(i)"
                    >
                      刪除
                    </button>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>

        <!-- 底部操作按鈕群 -->
        <div class="action-row bottom-action-row">
          <button
              class="primary-solid-btn"
              type="button"
              @click="goBack"
          >
            返回上一步
          </button>

          <button
              class="primary-outline-btn"
              type="button"
              @click="resetForm"
          >
            重新填寫
          </button>
        </div>

        <!-- 送出申請 -->
        <div class="submit-row">
          <button
              class="btn-submit-main"
              type="button"
              @click="submitApplication"
          >
            送 出 申 請
          </button>
          <!-- 回到頂部按鈕 -->
          <ScrollTopButton />

          <!-- 浮動聊天機器人 -->
          <FloatingChatbot />
        </div>

      </section>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'

// 共用流程條元件
import ProcessSteps from '../components/common/ProcessSteps.vue'

// 橘色圖示（放在 src/assets/applicationpage/）
import locationIcon from '../assets/applicationpage/location.png'
import listIcon from '../assets/applicationpage/list.png'
// 回到頂部的按鈕
import ScrollTopButton from "@/components/common/ScrollTopButton.vue";
// 浮動聊天機器人
import FloatingChatbot from "@/components/common/FloatingChatbot.vue";

// 初始化 router
const router = useRouter()

// 檔案輸入框的 ref
const fileInputRefs = ref([])

/**
 * 各區對應的清運集合地（示範文字，可之後換成真的資料）
 */
const areaAddressMap = {
  北區: '台中市北區○○路123號（北區清運點）',
  西區: '台中市西區民權路5號（西區清運點）',
  南區: '台中市南區建國路（南區清運點）'
}

/* ===== 表單狀態（放置地點區） ===== */
const form = reactive({
  placeArea: '', // 選哪一區
  address: '',   // 對應地址（自動帶）
  date: ''       // yyyy-mm-dd
})

/**
 * 選擇地區時，自動更新 address
 * 如果沒選地區，就清空 address
 */
function onAreaChange() {
  const area = form.placeArea
  if (area && areaAddressMap[area]) {
    form.address = areaAddressMap[area]
  } else {
    form.address = ''
  }
}

/* ===== 家具項目（清運內容填寫區） ===== */
const currentItem = reactive({
  type: '沙發',
  qty: [0, 0, 0],          // 預設沙發有3種選項
  files: [[], [], []],     // 每個選項對應的文件數組
  fileNames: [[], [], []]  // 每個選項對應的文件名數組
})

// 沙發選項
const sofaVariants = [
  { name: '單人座沙發', size: '約0.90 x 0.85 x 0.90 m' },
  { name: '雙人座沙發', size: '約1.60 x 0.85 x 0.90 m' },
  { name: '三人座沙發', size: '約2.00 x 0.90 x 0.90 m' }
]

// 床架選項
const bedVariants = [
  { name: '單人床架 不含床墊', size: '約0.90 × 1.88 × 0.45 m' },
  { name: '雙人床架 不含床墊', size: '約1.50 × 1.88 × 0.45 m' }
]

// 根據家具類型返回對應的選項
const currentVariants = computed(() => {
  if (currentItem.type === '沙發') {
    return sofaVariants
  } else if (currentItem.type === '床架') {
    return bedVariants
  }
  return []
})

// 切換家具類型時，重置 qty 長度
function onFurnitureTypeChange() {
  if (currentItem.type === '沙發') {
    currentItem.qty = [0, 0, 0]      // 三種沙發
    currentItem.files = [[], [], []]
    currentItem.fileNames = [[], [], []]
  } else if (currentItem.type === '床架') {
    currentItem.qty = [0, 0]         // 兩種床架
    currentItem.files = [[], []]
    currentItem.fileNames = [[], []]
  }
}

const addedItems = ref([])

/* 數量調整 */
function incQty(idx) {
  currentItem.qty[idx]++
}
function decQty(idx) {
  if (currentItem.qty[idx] > 0) {
    currentItem.qty[idx]--

    // 如果數量減少，也要相應減少文件
    const targetCount = currentItem.qty[idx]
    if (
        currentItem.files[idx] &&
        currentItem.files[idx].length > targetCount
    ) {
      currentItem.files[idx] =
          currentItem.files[idx].slice(0, targetCount)
      currentItem.fileNames[idx] =
          currentItem.fileNames[idx].slice(0, targetCount)
    }
  }
}

/* 計算總共需要上傳的照片數量 */
function getTotalPhotoCount() {
  return currentItem.qty.reduce((total, qty) => total + qty, 0)
}

/* 計算某個家具項目已上傳的照片數量 */
function getUploadedCount(idx) {
  return currentItem.files[idx]
      ? currentItem.files[idx].length
      : 0
}

/* 設置文件輸入框的ref */
function setFileInputRef(el, idx) {
  if (el) {
    fileInputRefs.value[idx] = el
  }
}

/* 檔案上傳 */
function triggerFileInput(idx) {
  if (fileInputRefs.value[idx]) {
    fileInputRefs.value[idx].click()
  }
}

function onFileChange(e, idx) {
  const files = Array.from(e.target.files || [])
  const requiredCount = currentItem.qty[idx]

  if (files.length === 0) return

  // 檢查文件數量是否超過需要的數量
  if (files.length > requiredCount) {
    alert(
        `此項目只需要 ${requiredCount} 張照片，您選擇了 ${files.length} 張，將只保留前 ${requiredCount} 張`
    )
  }

  // 取需要的文件數量
  const selectedFiles = files.slice(0, requiredCount)

  // 檢查文件格式和大小
  const validFiles = []
  const validFileNames = []

  for (let file of selectedFiles) {
    // 檢查文件格式
    if (!file.type.match(/^image\/(jpeg|jpg)$/)) {
      alert(`檔案 "${file.name}" 不是JPG格式，將被忽略`)
      continue
    }

    // 檢查文件大小 (5MB = 5 * 1024 * 1024 bytes)
    if (file.size > 5 * 1024 * 1024) {
      alert(`檔案 "${file.name}" 超過5MB限制，將被忽略`)
      continue
    }

    validFiles.push(file)
    validFileNames.push(file.name)
  }

  // 確保files和fileNames陣列存在
  if (!currentItem.files[idx]) {
    currentItem.files[idx] = []
  }
  if (!currentItem.fileNames[idx]) {
    currentItem.fileNames[idx] = []
  }

  // 更新文件和文件名
  currentItem.files[idx] = validFiles
  currentItem.fileNames[idx] = validFileNames
}

/* 移除單個檔案 */
function removeFile(idx, fileIdx) {
  if (currentItem.files[idx] && currentItem.fileNames[idx]) {
    currentItem.files[idx].splice(fileIdx, 1)
    currentItem.fileNames[idx].splice(fileIdx, 1)
  }
}

/* 把目前這組家具加入清單 */
function addItem() {
  // 檢查是否選擇了數量
  const hasQuantity = currentItem.qty.some(qty => qty > 0)
  if (!hasQuantity) {
    alert('請至少選擇一個家具的數量')
    return
  }

  // 檢查每個有數量的項目是否都有傳照片
  for (let i = 0; i < currentItem.qty.length; i++) {
    const requiredCount = currentItem.qty[i]
    const uploadedCount = getUploadedCount(i)

    if (
        requiredCount > 0 &&
        uploadedCount !== requiredCount
    ) {
      const variantName = currentVariants.value[i].name
      alert(
          `${variantName} 需要上傳 ${requiredCount} 張照片，但您只上傳了 ${uploadedCount} 張`
      )
      return
    }
  }

  const summaryParts = []
  const unit = currentItem.type === '沙發' ? '張' : '個'
  const allFiles = []
  const allFileNames = []

  currentVariants.value.forEach((variant, idx) => {
    const count = currentItem.qty[idx]
    if (count > 0) {
      summaryParts.push(
          `${variant.name} x ${count} ${unit}`
      )

      // 收集所有文件
      if (currentItem.files[idx]) {
        allFiles.push(...currentItem.files[idx])
      }
      if (currentItem.fileNames[idx]) {
        allFileNames.push(...currentItem.fileNames[idx])
      }
    }
  })

  addedItems.value.push({
    type: currentItem.type,
    qty: [...currentItem.qty],
    qtySummary: summaryParts.join('，'),
    files: allFiles,
    fileNames: allFileNames,
    totalPhotoCount: getTotalPhotoCount()
  })

  // 清空暫存欄位
  if (currentItem.type === '沙發') {
    currentItem.qty = [0, 0, 0]
    currentItem.files = [[], [], []]
    currentItem.fileNames = [[], [], []]
  } else if (currentItem.type === '床架') {
    currentItem.qty = [0, 0]
    currentItem.files = [[], []]
    currentItem.fileNames = [[], []]
  }
}

/* 刪除某筆已加入的家具 */
function removeItem(index) {
  addedItems.value.splice(index, 1)
}

/* 底部按鈕們 */
function goBack() {
  window.history.back()
}

function resetForm() {
  // 放置地點部份
  form.placeArea = ''
  form.address = ''
  form.date = ''

  // 家具部份
  currentItem.type = '沙發'
  currentItem.qty = [0, 0, 0] // 預設沙發有3種
  currentItem.files = [[], [], []]
  currentItem.fileNames = [[], [], []]
  addedItems.value = []
}

function submitApplication() {
  // 驗證放置地點
  if (!form.placeArea) {
    alert('請選擇放置地區')
    return
  }

  if (!form.date) {
    alert('請選擇清運日期')
    return
  }

  // 驗證清運內容
  if (addedItems.value.length === 0) {
    alert('請至少添加一項家具到清運列表')
    return
  }

  // 通過驗證，導航到案件成立頁面
  router.push('/case-created')
}
</script>

<style scoped>
/* 整頁 */
.apply-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}
.apply-content {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 20px 80px;
}

/* 主標題 */
.page-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #000;
  line-height: 1.3;
  margin: 80px 0 40px;
  letter-spacing: 0.1em;
}

/* ===== 整個淡藍背景的大區塊 ===== */
.apply-outer-box {
  background-color: #DCEDFF;
  border: 1px solid #DCEDFF;
  border-radius: 8px;
  padding: 40px 64px 56px;
}

/* 每個小段落（放置地點 / 清運內容填寫） */
.apply-block + .apply-block {
  margin-top: 32px;
}

/* 段落標題列：橘icon + 文字 */
.apply-block-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  font-size: 18px;
  font-weight: 700;
  color: #000;
  margin-bottom: 12px;
}
.apply-block-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
  margin-right: 8px;
}
.apply-block-title {
  font-size: 24px;
  font-weight: 700;
  color: #0057B8;
}
.important-text {
  color: #E67A00;
  font-weight: 700;
}

/* 內層白卡 */
.apply-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 16px 20px 24px;
}

/* ===== 表單欄位 ===== */
.form-row {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
  gap: 8px;
}
.form-row-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 16px;
  gap: 8px 12px;
}
.form-label,
.form-label-bold {
  font-size: 18px;
  font-weight: 700;
  color: #000;
  line-height: 1.4;
}
.form-label-bold {
  margin-bottom: 8px;
  display: inline-block;
}

.form-select,
.date-input {
  border: 1px solid #000;
  border-radius: 2px;
  padding: 6px 8px;
  font-size: 18px;
  line-height: 1.4;
  min-width: 180px;
  background-color: #fff;
  color: #000;
}
.furniture-select {
  min-width: 120px;
  max-width: 200px;
  text-align: center;
}

/* ===== 清運地址 顯示行為 ===== */
.address-placeholder-only {
  font-size: 15px;
  line-height: 1.4;
  color: #666;
  padding: 6px 0;
}
.address-display-only {
  font-size: 15px;
  line-height: 1.4;
  color: #000;
  padding: 6px 0;
  font-weight: 500;
}

/* ===== 家具數量列表 ===== */
.section-group {
  margin-bottom: 24px;
}

.furniture-type-section {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sofa-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #ccc;
  min-height: 50px;
}
.sofa-row:first-of-type {
  border-top: 1px solid #000;
}

.sofa-info {
  flex: 1 1 300px;
  font-size: 18px;
  line-height: 1.4;
  min-width: 250px;
  word-wrap: break-word;
  display: flex;
  align-items: center;
}
.sofa-name {
  font-weight: 700;
  color: #000;
  white-space: normal;
}
.sofa-name .sofa-size {
  font-size: 18px;
  color: #000;
  font-weight: normal;
  white-space: normal;
}

.sofa-qty-wrapper {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  min-width: 160px;
  font-size: 18px;
  font-weight: 600;
}
.qty-btn {
  border: 1px solid #000;
  background-color: #fff;
  border-radius: 2px;
  min-width: 28px;
  height: 28px;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}
.qty-value {
  min-width: 24px;
  text-align: center;
  font-size: 18px;
  font-weight: 700;
}
.qty-unit {
  font-size: 18px;
  font-weight: 700;
  color: #000;
}

/* ===== 上傳區塊 ===== */
.upload-area {
  border-top: 1px solid #ccc;
  padding-top: 16px;
  margin-top: 8px;
}

.upload-hint-box {
  background-color: #E8F2FF;
  border: 1px solid #DCEDFF;
  border-radius: 4px;
  padding: 12px 16px;
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.4;
}
.upload-hint-strong {
  font-weight: 700;
  color: #000;
}
.upload-hint-desc {
  color: #000;
}

.upload-field {
  font-size: 14px;
  color: #000;
  line-height: 1.5;
  margin-bottom: 16px;
}

.upload-note {
  margin-bottom: 8px;
  font-weight: 700;
  color: #000;
}

.upload-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.file-input {
  max-width: 220px;
  font-size: 14px;
}

.btn-choose-file {
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 6px;
  min-height: 44px;
  padding: 0 16px;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-choose-file:hover {
  filter: brightness(1.08);
}

.preview-file-name {
  margin-top: 8px;
  font-size: 14px;
  color: #000;
}

/* 「添加到已選家具」按鈕 */
.add-item-row {
  margin-top: 16px;
  text-align: center;
}
.btn-add-item {
  width: 100%;
  max-width: 1200px;
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 6px;
  min-height: 50px;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-add-item:hover {
  filter: brightness(1.08);
}

/* ===== 已添加項目 ===== */
.added-list-wrapper {
  border-top: 1px solid #ccc;
  margin-top: 24px;
  padding-top: 16px;
}

.added-list-header {
  font-size: 15px;
  font-weight: 700;
  color: #000;
  margin-bottom: 8px;
}

.added-list-box {
  background-color: #F8FBFF;
  border: 1px solid #DCEDFF;
  border-radius: 4px;
  padding: 24px 16px;
  text-align: center;
}

.empty-text {
  color: #888;
  font-size: 15px;
}

.added-list-ul {
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: left;
}
.added-item-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #ddd;
  padding: 8px 0;
  font-size: 15px;
  color: #000;
}
.added-item-text {
  flex: 1;
  padding-right: 12px;
}
.added-remove-btn {
  background: transparent;
  border: 1px solid #dc3545;
  border-radius: 2px;
  font-size: 14px;
  padding: 4px 8px;
  cursor: pointer;
  line-height: 1.2;
  color: #dc3545;
}
.added-remove-btn:hover {
  background-color: #dc3545;
  color: #fff;
}

.remove-file-btn {
  background: transparent;
  border: 1px solid #dc3545;
  border-radius: 2px;
  font-size: 14px;
  padding: 4px 8px;
  cursor: pointer;
  line-height: 1.2;
  color: #dc3545;
  margin-left: 8px;
}
.remove-file-btn:hover {
  background-color: #dc3545;
  color: #fff;
}

/* ===== 下方按鈕群 ===== */
.bottom-action-row {
  margin-top: 40px;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
}

.primary-solid-btn {
  min-width: 220px;
  background-color: #0057B8;
  color: #fff;
  border: 1px solid #0057B8;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  line-height: 50px;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.primary-outline-btn {
  min-width: 240px;
  background-color: #fff;
  color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  line-height: 50px;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.primary-solid-btn:hover,
.primary-outline-btn:hover {
  filter: brightness(1.08);
}

/* 送出申請 主鈕 */
.submit-row {
  text-align: center;
  margin-top: 32px;
}
.btn-submit-main {
  width: 100%;
  max-width: 500px;
  background-color: #0057B8;
  border: 1px solid #0057B8;
  border-radius: 6px;
  min-height: 50px;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.btn-submit-main:hover {
  filter: brightness(1.08);
}

/* ===== RWD (只有本頁自己的東西) ===== */
@media (max-width: 768px) {
  .apply-content {
    padding: 16px 16px 60px;
  }

  .page-title {
    font-size: 28px;
    margin: 40px 0 32px;
  }

  .btn-add-item,
  .btn-submit-main,
  .primary-solid-btn,
  .primary-outline-btn {
    min-width: 160px;
    font-size: 15px;
    line-height: 44px;
    min-height: 44px;
  }

  .action-row {
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 24px;
    margin: 30px 0 24px;
  }

  .action-row {
    flex-direction: column;
    gap: 12px;
  }

  .primary-solid-btn,
  .primary-outline-btn {
    min-width: 100%;
    font-size: 14px;
    line-height: 44px;
  }

  .btn-submit-main {
    max-width: 100%;
    font-size: 16px;
  }
}
</style>
