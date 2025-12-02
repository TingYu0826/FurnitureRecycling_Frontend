<template>
  <!-- 申請清運資料頁面 - 用戶填寫申請表單 -->
  <div class="apply-page-layout">
    <main class="apply-content">
      <!-- 流程條：第 2 步 -->
      <ProcessSteps :activeStep="2" />

      <!-- 頁面標題 -->
      <h1 class="page-title">申請清運資料</h1>

      <!-- 目前登入會員顯示 -->
      <div v-if="currentUserName" class="current-user-banner">
        目前已登入會員：<span class="current-user-name">{{ currentUserName }}</span>
      </div>

      <section class="apply-outer-box">
        <!-- 區塊一：放置地點(必填) -->
        <div class="apply-block">
          <div class="apply-block-header">
            <img :src="locationIcon" alt="地點圖標" class="apply-block-icon" />
            <span class="apply-block-title">
              放置地點
              <span class="important-text">（必填）</span>
            </span>
          </div>

          <div class="apply-card">
            <!-- 台中市區域選擇：必填＋即時清錯 -->
            <div class="form-row-inline">
              <label class="form-label">台中市</label>
              <select
                  class="form-select"
                  v-model="form.stationId"
                  @change="() => { onStationChange(); errors.stationId='' }"
                  :class="{ 'is-invalid': !!errors.stationId }"
                  aria-invalid="true"
              >
                <option value="">請選定放置地區</option>
                <option v-for="s in stationOptions" :key="s.value" :value="s.value">
                  {{ s.label }}<template v-if="s.address">（{{ s.address }}）</template>
                </option>
              </select>
              <p v-if="errors.stationId" class="field-error" role="alert">{{ errors.stationId }}</p>
            </div>

            <!-- 清運地址顯示（由站點查詢回填） -->
            <div class="form-row">
              <label class="form-label">清運地址：</label>
              <div v-if="!form.address" class="address-placeholder-only">請先選擇清運地點</div>
              <div v-else class="address-display-only">{{ form.address }}</div>
            </div>

            <!-- 清運日期：必填＋最小日期限制（後天） -->
            <div class="form-row-inline">
              <label class="form-label">清運日期：</label>
              <input
                  class="form-select date-input"
                  type="date"
                  v-model="form.requestDate"
                  @change="() => { onDateChange(); errors.date='' }"
                  :min="minDateStr"
                  :class="{ 'is-invalid': !!errors.date }"
                  aria-invalid="true"
              />
              <p v-if="errors.date" class="field-error" role="alert">{{ errors.date }}</p>
            </div>

            <!-- 放置資訊摘要（站點＋日期已填時顯示） -->
            <section class="confirm-summary" v-if="placementSummaryText">
              <div class="summary-box">
                <div class="summary-title">請確認放置資訊</div>
                <p class="summary-line">{{ placementSummaryText }}</p>
                <p class="summary-warning">逾時不受理。</p>
              </div>
            </section>
          </div>
        </div>

        <!-- 區塊二：清運內容填寫 -->
        <div class="apply-block">
          <div class="apply-block-header">
            <img :src="listIcon" alt="列表圖標" class="apply-block-icon" />
            <span class="apply-block-title">
              清運內容填寫
              <span class="important-text">（請依實際狀況填寫）</span>
            </span>
          </div>

          <div class="apply-card">
            <!-- 家具類型分頁選取 -->
            <div class="section-group">
              <div class="furniture-type-section">
                <label class="form-label-bold">家具類型</label>
                <select class="form-select furniture-select" v-model="currentType">
                  <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>

              <!-- 家具型號規格列（由後端品項轉換） -->
              <div
                  class="sofa-row"
                  v-for="variant in variantsByType[currentType] || []"
                  :key="variant.itemId"
              >
                <div class="sofa-info">
                  <div class="sofa-name">
                    {{ variant.itemName }}
                    <span class="sofa-size">（{{ variant.sizeText }}）</span>
                  </div>
                </div>

                <!-- 數量調整（每個 itemId 單獨維護 state） -->
                <div class="sofa-qty-wrapper">
                  <button class="qty-btn" type="button" @click="decQty(variant.itemId)">-</button>
                  <div class="qty-value">{{ stateByItemId[variant.itemId]?.qty || 0 }}</div>
                  <button class="qty-btn" type="button" @click="incQty(variant.itemId)">+</button>
                  <div class="qty-unit">{{ currentType === '床架' ? '個' : '張' }}</div>
                </div>
              </div>
            </div>

            <!-- 照片上傳區域（每件家具需上傳對應張數） -->
            <div class="upload-area">
              <div class="upload-hint-box">
                <p class="upload-hint-strong">重要提醒：每個家具項目需上傳一張照片</p>
                <p class="upload-hint-desc">例如：單人座沙發2張＋三人座沙發1張＝需上傳3張照片</p>
              </div>

              <div class="upload-summary" v-if="totalPhotoCount > 0">
                <p class="upload-summary-text">
                  根據您選擇的數量，需要上傳 <strong>{{ totalPhotoCount }}</strong> 張照片
                </p>
              </div>

              <!-- 只對「數量 > 0」的項目渲染上傳列 -->
              <div v-for="item in furnitureList" :key="item.itemId">
                <div
                    v-if="(stateByItemId[item.itemId]?.qty || 0) > 0"
                    class="individual-upload-section"
                    :class="{ 'group-invalid': !!errors.photosByItem[item.itemId] }"
                >
                  <h4 class="upload-section-title">
                    <span class="upload-section-name">{{ item.itemName }}</span>
                    <span class="upload-section-qty">({{ stateByItemId[item.itemId].qty }} {{ item.type === '床架' ? '個' : '張' }})</span>
                    <button type="button" class="item-reset-inline-btn" @click="clearItem(item.itemId)">清除此家具</button>
                  </h4>

                  <div class="upload-field">
                    <p class="upload-note">需要上傳 {{ stateByItemId[item.itemId].qty }} 張照片（JPG 或 PNG，≤5MB）</p>
                    <p class="upload-status">
                      已上傳：{{ (stateByItemId[item.itemId]?.images || []).length }} / {{ stateByItemId[item.itemId].qty }} 張
                    </p>

                    <div class="upload-row">
                      <!-- 隱藏 input，以按鈕觸發 -->
                      <input
                          type="file"
                          :ref="el => setFileInputRef(item.itemId, el)"
                          class="file-input"
                          @change="(e) => onFileChange(e, item.itemId)"
                          style="display:none;"
                          multiple
                          accept="image/jpeg,image/jpg,image/png"
                      />
                      <button type="button" class="btn-choose-file" @click="triggerFileInput(item.itemId)">
                        {{ (stateByItemId[item.itemId]?.qty || 0) > 1 ? '選擇圖片(可多選)' : '選擇圖片' }}
                      </button>
                    </div>

                    <div v-if="(stateByItemId[item.itemId]?.images || []).length > 0" class="preview-files">
                    <div v-for="(img, idx) in (stateByItemId[item.itemId]?.images || [])" :key="img.imageId || idx" class="preview-file-item">
                        <a
                            :href="img.imageUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="preview-file-name link-preview"
                        >
                          <img :src="img.imageUrl" class="preview-thumb" :alt="img.imageName || '預覽圖片'" style="max-width:40px;max-height:40px;margin-right:8px;vertical-align:middle;" />
                        </a>
                        <input v-model="img.imageName" class="image-name-input" :placeholder="img.originalFileName || '未提供名稱'" />
                        <button type="button" class="remove-file-btn" @click="removeFile(item.itemId, idx)">刪除</button>
                      </div>
                    </div>

                    <!-- 新增：清除這個家具項目的數量與檔案 -->
                  </div>

                  <p v-if="errors.photosByItem[item.itemId]" class="field-error" role="alert">
                    {{ errors.photosByItem[item.itemId] }}
                  </p>
                </div>
              </div>

              <div v-if="totalPhotoCount === 0" class="no-quantity-hint">
                <p class="upload-hint-desc">請先選擇家具數量，然後上傳對應的照片</p>
              </div>

              <!-- 將目前各品項數量彙總為「已選清單」 -->
              <div class="add-item-row">
                <button type="button" class="btn-add-item" @click="addItem">添 加 到 已 選 家 具</button>
              </div>
            </div>

            <!-- 清運內容摘要（已選清單） -->
            <section class="confirm-summary" v-if="itemSummaryText">
              <div class="summary-box">
                <div class="summary-title">請確認清運內容</div>
                <p class="summary-line">{{ itemSummaryText }}</p>
                <p class="summary-warning">每一種家具都需提供對應數量的清楚照片。未上傳或與數量不符，市府將不受理。</p>
              </div>
            </section>

            <!-- 已添加清單（若完全沒選則整塊高亮提示） -->
            <div class="added-list-wrapper" :class="{ 'group-invalid': !!errors.items || !!errors.added }">
              <div class="added-list-header">已添加項目({{ addedItems.length }})</div>
              <p v-if="errors.items" class="field-error" role="alert">{{ errors.items }}</p>
              <p v-if="errors.added" class="field-error" role="alert">{{ errors.added }}</p>

              <div class="added-list-box">
                <div v-if="addedItems.length === 0" class="empty-text">尚未添加任何項目</div>
                <ul v-else class="added-list-ul">
                  <li v-for="(it, i) in addedItemsDisplay" :key="i" class="added-item-row">
                    <div :class="['added-item-text', { indented: !it.showType }]">
                      <template v-if="it.showType">{{ it.catalogItem.type }}：</template>{{ it.qtySummary }}
                    </div>
                    <button class="added-remove-btn" type="button" @click="removeItem(i)">刪除</button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部操作 -->
        <div class="action-row bottom-action-row">
          <button class="primary-outline-btn" type="button" @click="cancelForm">取消填寫</button>
          <button class="primary-solid-btn" type="button" @click="resetForm">重新填寫</button>
        </div>

        <!-- 提交 -->
        <div class="submit-row">
          <button class="btn-submit-main" type="button" @click="submitApplication">送 出 申 請</button>
          <ScrollTopButton />
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
/**
 * 本檔案的核心邏輯：
 * 1) 狀態管理
 *    - form：放置資訊（站點/地址/日期）與申請人基本資料（userId...）
 *    - furnitureList：後端家具品項清單
 *    - stateByItemId：每個家具 itemId 的數量與上傳檔案狀態
 *    - addedItems：將「各 item 的數量」彙整成「使用者看得懂的摘要清單」
 * 2) 權限與流程
 *    - onMounted：若未登入，直接導去登入頁；已登入則初始化必需資料
 *    - submitApplication：雙層檢查（登入 + 欄位驗證），打後端建立申請單
 * 3) 體驗優化
 *    - localStorage 草稿機制：自動儲存/載入，返回時保留填寫內容
 *    - 文件上傳：檔案類型/大小限制，上傳到 Supabase Storage，僅存 publicUrl
 */

import { reactive, ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authState } from '@/stores/loginState.js' // ✅ 新增：從 store 讀取登入狀態，作為前端最後防線

// 共用元件
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'

// 圖片
import locationIcon from '../assets/applicationpage/location.png'
import listIcon from '../assets/applicationpage/list.png'

// =========================
// 【API 匯入】後端 API 與外部服務
// =========================
import { createApplication, getApplicationById } from '@/api/applications.js' // 送出申請單
import * as publicLookup from '@/api/publicLookup.js'     // 取得站點、家具清單
import { fetchStationDetail } from '@/api/stations.js'     // 取得站點詳細
import { uploadFile, isValidImageFile } from '@/utils/upload.js'

// 路由
const router = useRouter()
const route = useRoute()

/* =========================
   一、草稿儲存工具（LocalStorage）
   目的：離開頁面或返回時保留使用者已填資料
   設計考量：
   - 存放序列化後的 plain object，避免 Vue Proxy
   - 載入時保留目前登入的 userId（以當前 session 為準）
   - 若只有 stationId 沒 address，會再呼叫一次站點 API 以補地址
   ========================= */
const DRAFT_KEY = 'applyPage:draft:v1'

// 將 reactive 物件轉 plain，避免 Proxy 寫入 localStorage
function toPlain(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// 寫入草稿
function saveDraft() {
  // 只儲存純文字欄位，不儲存 images/selectedPhotos/base64
  // 過濾 stateByItemId
  const minimalStateByItemId = {};
  Object.keys(stateByItemId).forEach(k => {
    const s = stateByItemId[k];
    minimalStateByItemId[k] = {
      qty: s.qty || 0,
      // 只保留 filePaths/pendingFiles/remoteUrls 這些非 base64 欄位（如有必要）
      filePaths: Array.isArray(s.filePaths) ? s.filePaths.slice() : [],
      pendingFiles: Array.isArray(s.pendingFiles) ? [] : [], // 不存檔案物件
      remoteUrls: Array.isArray(s.remoteUrls) ? s.remoteUrls.slice() : [],
      // 不存 images/selectedPhotos/base64
    };
  });
  // 過濾 addedItems
  const minimalAddedItems = Array.isArray(addedItems.value)
    ? addedItems.value.map(it => ({
        itemId: it.itemId,
        catalogItem: it.catalogItem,
        qtySummary: it.qtySummary
        // 不存 images
      }))
    : [];
  const payload = {
    form: toPlain(form),
    stateByItemId: minimalStateByItemId,
    addedItems: minimalAddedItems,
    currentType: currentType.value,
    ts: Date.now()
  };
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch (e) {
    // QuotaExceededError 或其他錯誤
    console.warn('saveDraft failed:', e);
  }
}

// 載入草稿
// 回傳值：bool 表示是否成功載入（若沒有草稿或解析錯誤則回傳 false）
function loadDraft() {
  const raw = localStorage.getItem(DRAFT_KEY)
  if (!raw) return false
  try {
    const d = JSON.parse(raw)

    // 表單：userId 以當前登入為準，不覆蓋（避免草稿導致 userId 舊化）
    Object.assign(form, {
      userId: form.userId,
      name: d.form?.name ?? form.name,
      email: d.form?.email ?? form.email,
      phone: d.form?.phone ?? form.phone,
      stationId: d.form?.stationId ?? '',
      address: d.form?.address ?? '',
      requestDate: (d.form?.requestDate ?? d.form?.date ?? '')
    })

    // 各項目狀態（數量、已上傳連結）
    Object.keys(d.stateByItemId || {}).forEach(k => {
      stateByItemId[k] = d.stateByItemId[k]
    })

    addedItems.value = Array.isArray(d.addedItems) ? d.addedItems : []
    currentType.value = d.currentType || currentType.value

    // 若只有站點 ID 沒地址，補抓一次地址
    if (form.stationId && !form.address) onStationChange()

    return true
  } catch {
    return false
  }
}

// 清除草稿
function clearDraft() {
  localStorage.removeItem(DRAFT_KEY)
}

/* =========================
   二、頁面資料狀態
   ========================= */
// =========================
// 【響應式】站點選項（下拉選單用）
// =========================
const stationOptions = ref([])

// =========================
// 【響應式】申請人與放置資訊（表單資料）
// =========================
const form = reactive({
  userId: '',
  name: '',
  email: '',
  phone: '',
  stationId: route.query.stationId ?? '',
  address: '',
  requestDate: route.query.requestDate ?? ''
})

// 顯示目前登入會員名稱（優先 authState，其次表單回填，再次 localStorage 快取）
const currentUserName = computed(() => {
  if (authState?.userName) return authState.userName
  if (form.name) return form.name
  try {
    const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
    if (!raw) return ''
    const u = JSON.parse(raw)
    return u?.fullName || u?.name || ''
  } catch { return '' }
})

// 初始嘗試從 localStorage 還原登入者基本資料（非權限判定，只是回填 UI）
try {
  // 優先使用新的 fr:currentUser，其次 currentUser，再次 user（相容舊流程）
  const rawFR = localStorage.getItem('fr:currentUser')
  const rawCurrent = localStorage.getItem('currentUser')
  const rawUser = localStorage.getItem('user')
  const u = rawFR ? JSON.parse(rawFR) : (rawCurrent ? JSON.parse(rawCurrent) : (rawUser ? JSON.parse(rawUser) : null))
  if (u?.userId) form.userId = u.userId
  if (u?.fullName) form.name = u.fullName
  else if (u?.name) form.name = u.name
  if (u?.email) form.email = u.email
  if (u?.phone) form.phone = u.phone
} catch {}

// 日期下限：至少後天（避免選擇太近日期）
const minDate = new Date()
minDate.setDate(minDate.getDate() + 2)
// =========================
// 【純 JS 工具】日期格式化（yyyy-mm-dd）
// =========================
function formatDateLocal(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
const minDateStr = formatDateLocal(minDate)

// =========================
// 【純 JS 工具】尺寸顯示（四捨五入到小數第二位）
// =========================
function formatDimension(val) {
  if (val === null || val === undefined) return '—'
  const n = Number(val)
  if (Number.isNaN(n)) return '—'
  return (Math.round(n * 100) / 100).toString()
}

/* 家具清單與分類（由後端拉取） */
const furnitureList = ref([])        // 後端品項
const currentType = ref('')          // 目前選擇的類型分頁
const variantsByType = computed(() => {
  const map = {}
  for (const f of furnitureList.value) {
    if (!map[f.type]) map[f.type] = []
    map[f.type].push({
      itemId: f.itemId,
      itemName: f.itemName,
      lengthM: f.lengthM,
      widthM: f.widthM,
      heightM: f.heightM,
      sizeText: `約 ${formatDimension(f.lengthM)}m × ${formatDimension(f.widthM)}m × ${formatDimension(f.heightM)}m`
    })
  }
  return map
})
const typeOptions = computed(() => Object.keys(variantsByType.value))

// =========================
// 【響應式】每個 item 的狀態（數量、已上傳檔名與預覽 URL、遠端路徑）
// =========================
const stateByItemId = reactive({})
function ensureItemState(itemId) {
  if (!stateByItemId[itemId]) {
    stateByItemId[itemId] = { qty: 0, images: [], filePaths: [], pendingFiles: [], remoteUrls: [], selectedPhotos: [] }
  } else {
    const s = stateByItemId[itemId]
    s.images = Array.isArray(s.images) ? s.images : []
    s.filePaths = Array.isArray(s.filePaths) ? s.filePaths : []
    s.pendingFiles = Array.isArray(s.pendingFiles) ? s.pendingFiles : []
    s.remoteUrls = Array.isArray(s.remoteUrls) ? s.remoteUrls : []
    s.selectedPhotos = Array.isArray(s.selectedPhotos) ? s.selectedPhotos : []
  }
  return stateByItemId[itemId]
}

// =========================
// 【響應式】檔案 input refs（以按鈕觸發隱藏 input）
// =========================
const fileInputRefs = ref({})
function setFileInputRef(itemId, el) { if (el) fileInputRefs.value[itemId] = el }
function triggerFileInput(itemId) { fileInputRefs.value[itemId]?.click() }

// =========================
// 【響應式】需上傳的總照片數（= 所有 item 的 qty 加總）
// =========================
const totalPhotoCount = computed(() =>
    Object.values(stateByItemId).reduce((sum, s) => sum + (s.qty || 0), 0)
)

// =========================
// 【響應式】將各 item 的數量聚合成「已選清單」供使用者檢查
// =========================
const addedItems = ref([])
// 【方法/事件處理】彙整已選家具（只追加新項目，不覆蓋）
function addItem() {
  addedItems.value = []; // 先清空，避免累積舊資料
  for (const item of furnitureList.value) {
    if (!item.itemId) {
      console.warn('家具 itemId 為 null/undefined，item:', item)
      continue
    }
    const s = ensureItemState(item.itemId);
    if (!s || s.qty <= 0) continue;
    // 取 remoteUrls 作為 images
    const images = (s.remoteUrls || []).map((url, idx) => ({
      imageUrl: url,
      imageName: s.images[idx]?.imageName || ''
    }))
    const unit = item.type === '床架' ? '個' : '張';
    addedItems.value.push({
      itemId: item.itemId,
      catalogItem: { type: item.type },
      qtySummary: `${item.itemName} x ${s.qty} ${unit}`,
      images: images
    });
  }
  console.log('addItem後的addedItems:', addedItems.value)
}
// 分組顯示：同類型第一筆顯示類型，其後同類型行僅縮排顯示內容
const addedItemsDisplay = computed(() => {
  const result = []
  const seen = new Set()
  for (const it of addedItems.value) {
    const type = it.catalogItem.type
    const showType = !seen.has(type)
    if (showType) seen.add(type)
    result.push({ ...it, showType })
  }
  return result
})
const itemSummaryText = computed(() => {
  if (!addedItems.value.length) return ''
  return addedItems.value.map(it => `${it.catalogItem.type}：${it.qtySummary}`).join('；')
})
// 【方法/事件處理】移除已選家具
function removeItem(i) { addedItems.value.splice(i, 1) }

/* 數量調整：同時處理刪減時的檔案對齊 */
function incQty(itemId) {
  const s = ensureItemState(itemId)
  s.qty++
}

function decQty(itemId) {
  const s = ensureItemState(itemId)
  if (s.qty > 0) {
    s.qty--

    const imgs = s.images || []      // ← 新增安全防呆
    if (imgs.length > s.qty) {
      s.images = imgs.slice(0, s.qty)
      s.filePaths = (s.filePaths || []).slice(0, s.qty)
    }
  }
}

// 新增：清除單一家具（數量歸零＋清空檔案＋移除快照）
function clearItem(itemId){
  const s = stateByItemId[itemId]
  if(!s) return
  // 若之前有錯誤提示移除
  if(errors.photosByItem[itemId]) delete errors.photosByItem[itemId]
  // 釋放所有預覽 URL
  try { (s.images || []).forEach(u=>{ try{ URL.revokeObjectURL(u.imageUrl) }catch{} }) } catch {}
  s.qty = 0
  s.images = []
  s.filePaths = []
  s.pendingFiles = []
  s.remoteUrls = []
  // 從已選家具快照列表移除所有同 itemId 的行
  addedItems.value = addedItems.value.filter(it => it.itemId !== itemId)
}

/* =========================
   三、表單與檔案上傳
   =========================
   - 表單驗證：確保必要欄位皆已填寫且格式正確
   - 圖片上傳：限制檔型/大小，上傳至 Supabase Storage，保存 publicUrl 與原檔名
   ========================= */

/* 圖片上傳：限制檔型/大小，上傳至 Supabase Storage，保存 publicUrl 與原檔名 */
async function onFileChange(e, itemId) {
  const s = ensureItemState(itemId)
  const files = Array.from(e.target.files || [])
  files.forEach(file => {
    if (!isValidImageFile(file)) return
    const reader = new FileReader()
    reader.onload = () => {
      s.images.push({
        imageId: Math.random().toString(36).slice(2),
        imageUrl: reader.result,
        imageName: file.name,
        originalFileName: file.name
      })
      s.pendingFiles.push(file) // 關鍵：同步 push 到 pendingFiles
    }
    reader.readAsDataURL(file)
  })
}

/* 刪除單一已上傳紀錄（此處不直接刪雲端檔案，僅移除 UI 與 payload） */
function removeFile(itemId, idx) {
  stateByItemId[itemId].images.splice(idx, 1)
}

// =========================
// 【API 串接】站點改變時回填站點的清運地址
// =========================
async function onStationChange() {
  form.address = ''
  if (!form.stationId) return
  try {
    // 串接 API：取得站點詳細
    const res = await fetchStationDetail(form.stationId)
    form.address = res.data?.address || ''
  } catch (e) {
    console.error('取得站點詳細失敗', e)
  }
}
function onDateChange() { /* 保留擴充點，例如限制週末不可選等 */ }

/* 放置資訊摘要（顯示「何時放到哪裡」與「前一日 17:00 前完成」） */
const placementSummaryText = computed(() => {
  if (!form.requestDate || !form.stationId) return ''
  const stationObj = stationOptions.value.find(s => s.value === form.stationId)
  const stationLabel = stationObj ? stationObj.label : form.stationId
  const d = new Date(form.requestDate)
  if (Number.isNaN(d.getTime())) return ''
  const prev = new Date(d); prev.setDate(d.getDate() - 1)
  const prevStr = formatDateLocal(prev)
  return `於 ${form.requestDate} 請將家具放置於「${stationLabel}」。\n並請在 ${prevStr} 17:00 前完成家具放置。`
})

// =========================
// 【響應式】驗證狀態
// =========================
const errors = reactive({ stationId: '', date: '', items: '', added: '', photosByItem: {} })
function clearErrors() { errors.stationId=''; errors.date=''; errors.items=''; errors.added=''; errors.photosByItem = {} }

// 表單驗證：站點/日期/至少 1 項家具/照片數量對齊
// 回傳值：boolean，true 表示驗證通過
function validateForm() {
  clearErrors(); let ok = true
  if (!form.stationId) { errors.stationId = '必須填寫'; ok = false }
  if (!form.requestDate) { errors.date = '必須填寫'; ok = false }
  else if (form.requestDate < minDateStr) { errors.date = `日期至少為 ${minDateStr}（後天）`; ok = false }
  const anyQty = furnitureList.value.some(it => (stateByItemId[it.itemId]?.qty || 0) > 0)
  if (!anyQty) { errors.items = '請至少選擇 1 項家具並設定數量'; ok = false }
  if (anyQty && addedItems.value.length === 0) { errors.added = '請先按下「添加到已選家具」按鈕再送出'; ok = false }
  for (const it of furnitureList.value) {
    const s = stateByItemId[it.itemId]
    if (!s || s.qty === 0) continue
    const localSelected = s.pendingFiles.length
    if (localSelected < s.qty) { errors.photosByItem[it.itemId] = `此項需選擇 ${s.qty} 張照片，已選擇 ${localSelected} 張`; ok = false }
  }
  return ok
}

// 聚焦第一個錯誤欄位，降低修正成本
async function focusFirstError() {
  await nextTick()
  const first = document.querySelector('.is-invalid') || document.querySelector('.group-invalid')
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  ;(first)?.focus?.()
}

/* =========================
   四、提交／返回／重設
   ========================= */
async function submitApplication() {
  if (!validateForm()) { alert('請完整填寫必填欄位'); await focusFirstError(); return }
  const confirmMsg = '是否確認送出申請？\n\n送出後若已進入審核流程可能無法再修改。'
  if (!window.confirm(confirmMsg)) return
  const loggedByStore = !!authState.isLoggedIn
  let loggedByLocal
  try {
    const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
    const u = raw ? JSON.parse(raw) : null
    loggedByLocal = !!u?.userId
  } catch { loggedByLocal = false }
  if (!(loggedByStore || loggedByLocal)) { alert('請先登入會員再送出申請'); router.push({ name: 'login', query: { redirect: '/apply' } }); return }
  // 真正開始上傳所有 pendingFiles → remoteUrls
  const uploadErrorsCollect = []
  for (const item of furnitureList.value) {
    const s = stateByItemId[item.itemId]
    if (!s || s.qty === 0) continue
    s.remoteUrls = []
    const filesToUpload = s.pendingFiles.slice(0, s.qty)
    for (const f of filesToUpload) {
      try {
        const { url } = await uploadFile(f)
        if (url) s.remoteUrls.push(url)
        else uploadErrorsCollect.push(`${item.itemName} 有檔案未取得 URL`)
      } catch (e) {
        uploadErrorsCollect.push(`${item.itemName} 上傳失敗: ${f.name}`)
      }
    }
    if (s.remoteUrls.length < s.qty) {
      errors.photosByItem[item.itemId] = `此項需上傳 ${s.qty} 張照片，已成功 ${s.remoteUrls.length} 張`
    }
  }
  if (uploadErrorsCollect.length || Object.keys(errors.photosByItem).length) {
    alert('部分照片上傳失敗，請重試。\n' + uploadErrorsCollect.join('\n'))
    return
  }
  // 送出前防呆：明確檢查 addedItems 是否有無效 itemId
  const invalidItems = addedItems.value.filter(it =>
    !it.itemId || it.itemId === 'null' || it.itemId === 'undefined' || isNaN(Number(it.itemId))
  );
  if (invalidItems.length > 0) {
    alert('有無效的家具 ID：' + invalidItems.map(it => it.itemId).join(', ') + '，請重新選擇家具品項。');
    return;
  }
  // 構建 items payload，只 map 有效 itemId
  const items = addedItems.value
    .filter(addedItem => {
      return typeof addedItem.itemId === 'number' && !isNaN(addedItem.itemId)
        || (typeof addedItem.itemId === 'string' && addedItem.itemId !== '' && addedItem.itemId !== 'null' && addedItem.itemId !== 'undefined' && !isNaN(Number(addedItem.itemId)));
    })
    .map(addedItem => ({
      furnitureItemId: Number(addedItem.itemId),
      quantity: stateByItemId[addedItem.itemId]?.qty || 0,
      images: (stateByItemId[addedItem.itemId]?.remoteUrls || []).map((url, idx) => ({
        imageUrl: url,
        imageName: (stateByItemId[addedItem.itemId]?.images[idx]?.imageName || '')
      }))
    }));
  console.log('送出前 items payload:', items)
  if (items.length === 0) {
    alert('請先選擇家具並添加到已選清單')
    return
  }
  // 整理 payload 使用 remoteUrls
  const payload = {
    userId: form.userId,
    stationId: form.stationId,
    requestedDate: form.requestDate,
    totalItems: items.reduce((sum, it) => sum + (it.quantity || 0), 0),
    suggestedVehicle: 'FLATBED',
    status: 'SUBMITTED',
    items,
    ...(isEditMode.value ? { originalApplicationId: editingApplicationId.value } : {})
  }
  try {
    const data = await createApplication(payload)
    // 新增：如果 response status 為 201，直接視為成功
    if (data && (data.applicationId || data.id)) {
      const appId = data.applicationId || data.id
      const stationLabel = (stationOptions.value.find(s => s.value === form.stationId)?.label) || form.stationId
      const draft = { stationId: form.stationId, stationLabel, address: form.address || '', requestedDate: form.requestDate, items: payload.items }
      sessionStorage.setItem(`caseDraft:${appId}`, JSON.stringify(draft))
      sessionStorage.setItem('lastAppId', appId)
      Object.values(stateByItemId).forEach(s => (s.images || []).forEach(u => { try { URL.revokeObjectURL(u.imageUrl) } catch {} }))
      resetForm()
      router.push(`/case-created/${appId}`)
      return
    }
    // 若 response 沒有 applicationId/id，才視為失敗
    alert('後端回應缺少申請單編號');
    return
  } catch (err) {
    console.error('申請送出失敗:', err?.response || err)
    const msg = err?.response?.data?.message || '申請送出失敗，請稍後再試。'
    alert(msg)
  }
}

/** 返回上一頁前保存草稿，確保回來仍在 */
function cancelForm(){
  try { clearDraft() } catch {}
  // 不保存草稿直接導向首頁
  router.push('/')
}

/** 重新填寫：清畫面＋清本機草稿 */
function resetForm() {
  form.stationId = ''
  form.address = ''
  form.date = ''
  form.requestDate = ''
  Object.keys(stateByItemId).forEach(k => {
    const s = stateByItemId[k]
    s.images.forEach(u => { try { URL.revokeObjectURL(u.imageUrl) } catch {} })
    s.qty = 0; s.images = []; s.filePaths = []; s.pendingFiles = []; s.remoteUrls = []
  })
  addedItems.value = []
  clearErrors()
  clearDraft()
}

/* =========================
   五、初始化與自動儲存
   =========================
   初始化會：
   - 檢查 localStorage currentUser（若無則導到登入）
   - 平行拉取站點與家具清單
   - 設定預設分頁並嘗試載入草稿
   自動儲存：
   - 使用 watch 監聽重要狀態並在使用者停止輸入 400ms 後寫入 localStorage
   ========================= */
onMounted(async () => {
  // 如果 URL 帶有 line_user 參數（base64 的 me），嘗試解析並寫入 localStorage/currentUser
  try {
    const params = new URLSearchParams(window.location.search)
    const b64 = params.get('line_user')
    if (b64) {
      try {
        const str = typeof window !== 'undefined' && window.atob ? decodeURIComponent(escape(window.atob(b64))) : Buffer.from(b64, 'base64').toString('utf8')
        const u = JSON.parse(str)
        if (u) {
          try {
            localStorage.setItem('currentUser', JSON.stringify(u))
            localStorage.setItem('fr:currentUser', JSON.stringify(u))
          } catch (e) { console.warn('persist currentUser failed', e) }
          if (u?.userId) form.userId = u.userId
          if (u?.fullName) form.name = u.fullName
          else if (u?.name) form.name = u.name
          if (u?.email) form.email = u.email
          if (u?.phone) form.phone = u.phone
        }
      } catch (e) {
        console.warn('decode line_user on apply page failed', e)
      }
    }
  } catch (e) {
    // noop
  }

  // ✅ 溫和登入還原：優先使用 authState，其次 localStorage，再次 URL query.userId
  let uid = authState.userId

  // ② 嘗試從 localStorage 回復
  if (!uid) {
    try {
      const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
      if (raw) {
        const u = JSON.parse(raw)
        uid = u?.userId
        if (uid) {
          if (typeof authState.setCurrentUser === 'function') {
            authState.setCurrentUser(u)
          } else {
            authState.userId = uid
            authState.userName = u.fullName || u.name || u.displayName || u.userName || ''
            authState.userEmail = u.email || ''
            authState.userPhone = u.phone || ''
          }
          authState.isLoggedIn = true
          try { sessionStorage.setItem('fr:session', '1') } catch {}
        }
      }
    } catch { /* ignore */ }
  }

  // ③ 最後再看 URL 上是否帶 userId（從 LINE/後端導回）
  if (!uid) {
    const qId = route.query?.userId
    if (qId) {
      uid = qId
      authState.userId = qId
      authState.isLoggedIn = true
      try {
        sessionStorage.setItem('fr:session', '1')
        localStorage.setItem('fr:currentUser', JSON.stringify({ userId: qId }))
      } catch {}
    }
  }

  // ④ 真的補不起來才擋掉
  if (!uid) {
    alert('尚未登入，請先登入再申請')
    router.push({ name: 'login', query: { redirect: '/apply' } })
    return
  }

  // 確認表單中也有 userId
  form.userId = uid

  // 初始化站點清單與家具品項清單
  try {
    // 串接 API：平行取得站點與家具清單
    const [resStations, resFurniture] = await Promise.all([
      publicLookup.fetchStations(),
      publicLookup.fetchFurnitureItems()
    ])
    // 正規化站點清單，確保有 value/label/address 可用於顯示「名稱（地址）」
    const rawStations = resStations.data || []
    stationOptions.value = rawStations.map((s) => ({
      value: s?.value ?? s?.stationId ?? s?.id ?? s?.code ?? String(s),
      label: s?.label ?? s?.name ?? s?.stationName ?? s?.title ?? String(s),
      address: s?.address ?? s?.location ?? s?.addr ?? s?.addressText ?? ''
    }))

    // 進一步補齊沒有 address 的站點（逐一打明細 API）
    const needDetail = stationOptions.value.filter(o => o.value && !o.address)
    if (needDetail.length > 0) {
      try {
        await Promise.all(needDetail.map(async (o) => {
          try {
            const res = await fetchStationDetail(o.value)
            o.address = res?.data?.address || res?.data?.location || res?.data?.addr || res?.data?.addressText || ''
          } catch {}
        }))
      } catch {}
    }

    furnitureList.value = resFurniture.data || []

    // 設定預設分頁（第一個類型）
    const types = Object.keys(
        furnitureList.value.reduce((acc, f) => { acc[f.type] = true; return acc }, {})
    )
    currentType.value = types[0] || ''

    // 清單就緒後再嘗試載入草稿，避免還原時找不到 item
    loadDraft()
  } catch (e) {
    console.error('初始化失敗', e)
    alert('初始化失敗，請重新整理或稍後再試')
  }
})

// 自動儲存：使用者停止輸入 400ms 後寫入草稿
let draftTimer = null
function scheduleSaveDraft() {
  clearTimeout(draftTimer)
  draftTimer = setTimeout(saveDraft, 400)
}
watch(form, scheduleSaveDraft, { deep: true })
watch(stateByItemId, scheduleSaveDraft, { deep: true })
watch(addedItems, scheduleSaveDraft, { deep: true })
watch(currentType, scheduleSaveDraft)

// 分頁關閉或重新整理前，保險存一次
window.addEventListener('beforeunload', saveDraft)

// 編輯模式相關
const isEditMode = ref(false)
const editingApplicationId = ref('')
// 載入編輯資料
async function loadForEdit(appId){
  try {
    const data = await getApplicationById(appId)
    if (!data || !data.applicationId) return
    isEditMode.value = true
    editingApplicationId.value = data.applicationId
    form.stationId = data.stationId || ''
    form.requestDate = data.requestedDate || ''
    if (!furnitureList.value.length) {
      let retries=0; while(!furnitureList.value.length && retries<10){ await new Promise(r=>setTimeout(r,150)); retries++ }
    }
    const rawItems = Array.isArray(data.items)?data.items:[]
    for(const it of rawItems){
      const key = it.furnitureItemId || it.itemId || it.id
      if(!key) continue
      const s = ensureItemState(key)
      s.qty = it.quantity || 0
      const photos = Array.isArray(it.photos)?it.photos:[]
      s.remoteUrls = photos.slice()
      s.pendingFiles = []
      s.fileNames = photos.map(p=> (p.split('/').pop()||'photo'))
      s.previewUrls.forEach(u=>{ try{ URL.revokeObjectURL(u) }catch{} })
      s.previewUrls = photos.slice()
    }
    addItem()
    if(form.stationId && !form.address) onStationChange()
  } catch(e){ console.warn('loadForEdit failed', e) }
}

// 掛載時檢查是否有 edit= 的參數，有則載入該申請單資料
onMounted(async () => {
  // 移除重複與錯誤插入的第二個 onMounted 區塊，整合 editId 載入到第一個 onMounted 成功後段
  // ...existing code onMounted definition remains above...

  // 掛載時檢查是否有 edit= 的參數，有則載入該申請單資料
  try {
    const editId = route.query.edit
    if (editId) loadForEdit(editId)
  } catch (e) {
    // noop
  }

  // ✅ 溫和登入還原：優先使用 authState，其次 localStorage，再次 URL query.userId
  let uid = authState.userId

  // ② 嘗試從 localStorage 回復
  if (!uid) {
    try {
      const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
      if (raw) {
        const u = JSON.parse(raw)
        uid = u?.userId
        if (uid) {
          if (typeof authState.setCurrentUser === 'function') {
            authState.setCurrentUser(u)
          } else {
            authState.userId = uid
            authState.userName = u.fullName || u.name || u.displayName || u.userName || ''
            authState.userEmail = u.email || ''
            authState.userPhone = u.phone || ''
          }
          authState.isLoggedIn = true
          try { sessionStorage.setItem('fr:session', '1') } catch {}
        }
      }
    } catch { /* ignore */ }
  }

  // ③ 最後再看 URL 上是否帶 userId（從 LINE/後端導回）
  if (!uid) {
    const qId = route.query?.userId
    if (qId) {
      uid = qId
      authState.userId = qId
      authState.isLoggedIn = true
      try {
        sessionStorage.setItem('fr:session', '1')
        localStorage.setItem('fr:currentUser', JSON.stringify({ userId: qId }))
      } catch {}
    }
  }

  // ④ 真的補不起來才擋掉
  if (!uid) {
    alert('尚未登入，請先登入再申請')
    router.push({ name: 'login', query: { redirect: '/apply' } })
    return
  }

  // 確認表單中也有 userId
  form.userId = uid

  // 初始化站點清單與家具品項清單
  try {
    // 串接 API：平行取得站點與家具清單
    const [resStations, resFurniture] = await Promise.all([
      publicLookup.fetchStations(),
      publicLookup.fetchFurnitureItems()
    ])
    // 正規化站點清單，確保有 value/label/address 可用於顯示「名稱（地址）」
    const rawStations = resStations.data || []
    stationOptions.value = rawStations.map((s) => ({
      value: s?.value ?? s?.stationId ?? s?.id ?? s?.code ?? String(s),
      label: s?.label ?? s?.name ?? s?.stationName ?? s?.title ?? String(s),
      address: s?.address ?? s?.location ?? s?.addr ?? s?.addressText ?? ''
    }))

    // 進一步補齊沒有 address 的站點（逐一打明細 API）
    const needDetail = stationOptions.value.filter(o => o.value && !o.address)
    if (needDetail.length > 0) {
      try {
        await Promise.all(needDetail.map(async (o) => {
          try {
            const res = await fetchStationDetail(o.value)
            o.address = res?.data?.address || res?.data?.location || res?.data?.addr || res?.data?.addressText || ''
          } catch {}
        }))
      } catch {}
    }

    furnitureList.value = resFurniture.data || []

    // 設定預設分頁（第一個類型）
    const types = Object.keys(
        furnitureList.value.reduce((acc, f) => { acc[f.type] = true; return acc }, {})
    )
    currentType.value = types[0] || ''

    // 清單就緒後再嘗試載入草稿，避免還原時找不到 item
    loadDraft()
  } catch (e) {
    console.error('初始化失敗', e)
    alert('初始化失敗，請重新整理或稍後再試')
  }
})

// 自動儲存：使用者停止輸入 400ms 後寫入草稿
// let draftTimer = null
// function scheduleSaveDraft() {
//   clearTimeout(draftTimer)
//   draftTimer = setTimeout(saveDraft, 400)
// }
// watch(form, scheduleSaveDraft, { deep: true })
// watch(stateByItemId, scheduleSaveDraft, { deep: true })
// watch(addedItems, scheduleSaveDraft, { deep: true })
// watch(currentType, scheduleSaveDraft)

// 分頁關閉或重新整理前，保險存一次
window.addEventListener('beforeunload', saveDraft)
</script>

<style scoped>
.sofa-qty-wrapper{ margin-left:auto; }
/* === 基礎 === */
*, *::before, *::after { box-sizing: border-box; }

.apply-page-layout{
  background:#fff;
  font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;
  color:#1a1a1a; line-height:1.5;
  width: 100%;
  overflow-x: hidden;
}
.apply-content{
  max-width:900px; width:100%;
  margin:0 auto; padding:20px 20px 80px;
  box-sizing: border-box;
}

/* 在 1024px 解析度下調整容器寬度 */
@media screen and (width: 1024px) {
  .apply-content{
    max-width: 95%;
    padding: 20px 24px 80px;
  }
}
.page-title{
  text-align:center; font-size:32px; font-weight:700; color:#000;
  line-height:1.3; margin:80px 0 40px; letter-spacing:.1em;
}

/* === 大框 === */
.apply-outer-box{
  background:#DCEDFF; border:1px solid #DCEDFF; border-radius:8px;
  padding:32px 32px 32px 32px;
}
.apply-block + .apply-block{ margin-top:32px; }

/* === 標頭 === */
.apply-block-header{
  display:flex; align-items:center; flex-wrap:wrap;
  font-size:18px; font-weight:700; color:#000; margin-bottom:12px;
}
.apply-block-icon{ width:52px; height:52px; object-fit:contain; margin-right:8px; }
.apply-block-title{ font-size:24px; font-weight:700; color:#0057B8; }
.important-text{ color:#E67A00; font-weight:700; }

/* === 卡片 === */
.apply-card{ background:#fff; border-radius:8px; padding:16px 20px 24px; }

/* === 表單 === */
.form-row{ display:flex; flex-direction:column; margin-bottom:16px; gap:8px; }
.form-row-inline{ display:flex; flex-wrap:wrap; align-items:center; margin-bottom:16px; gap:8px 12px; }
.form-label,.form-label-bold{ font-size:18px; font-weight:700; color:#000; line-height:1.4; }
.form-label-bold{ margin-bottom:8px; display:inline-block; }

/* 可縮放寬度 */
.form-select,.date-input{
  border:1px solid #000; border-radius:2px; padding:6px 8px;
  font-size:18px; line-height:1.4; background:#fff; color:#000;
  min-width:0; width:min(100%, 360px); max-width: 100%;
  box-sizing: border-box;
}
.furniture-select{
  width:min(100%, 240px);
  max-width: 100%;
  text-align:center;
  box-sizing: border-box;
}

/* === 地址 === */
.address-placeholder-only,.address-display-only{ font-size:15px; line-height:1.4; padding:6px 0; color:#000; }
.address-placeholder-only{ color:#666; font-weight:400; }
.address-display-only{ font-weight:500; word-break:break-word; }

/* === 摘要 === */
.confirm-summary{ margin-top:16px; margin-bottom:24px; }
.summary-box{
  background:#FFF6E0; border:1px solid #FFC772; border-radius:4px;
  padding:16px; font-size:15px; line-height:1.5; color:#000;
}
.summary-title{ font-weight:700; color:#E67A00; margin-bottom:8px; font-size:16px; }
.summary-line{ margin:0 0 8px 0; white-space:pre-line; color:#000; }
.summary-warning{ margin:0; color:#E67A00; font-weight:700; font-size:14px; }

/* === 家具區 === */
.section-group{ margin-bottom:24px; }
.furniture-type-section{ margin-bottom:16px; display:flex; flex-direction:column; gap:8px; }
.sofa-row{
  display:flex; flex-wrap:wrap; align-items:center;
  padding:12px 0; border-top:1px solid #ccc; min-height:50px;
}
.sofa-row:first-of-type{ border-top:1px solid #000; }
.sofa-info{ flex:1 1 200px; min-width:0; font-size:18px; line-height:1.4; display:flex; align-items:center; overflow-wrap:anywhere; word-break: break-word; }
.sofa-name{ font-weight:700; color:#000; white-space:normal; word-break: break-word; overflow-wrap: anywhere; }
.sofa-name .sofa-size{ font-size:18px; color:#000; font-weight:400; white-space:normal; word-break: break-word; overflow-wrap: anywhere; }

.sofa-qty-wrapper{ display:flex; align-items:center; gap:8px; flex:0 0 auto; min-width:0; flex-wrap: nowrap; }
.qty-btn{ border:1px solid #000; background:#fff; border-radius:2px; min-width:28px; height:28px; font-size:18px; line-height:1; cursor:pointer; }
.qty-value{ min-width:24px; text-align:center; font-size:18px; font-weight:700; }
.qty-unit{ font-size:18px; font-weight:700; color:#000; }

/* === 上傳 === */
.upload-area{ border-top:1px solid #ccc; padding-top:16px; margin-top:8px; }
.upload-hint-box{ background:#E8F2FF; border:1px solid #DCEDFF; border-radius:4px; padding:12px 16px; margin-bottom:16px; font-size:14px; line-height:1.4; }
.upload-hint-strong{ font-weight:700; color:#000; }
.upload-hint-desc{ color:#000; }
.upload-field{ font-size:14px; color:#000; line-height:1.5; margin-bottom:16px; }
.upload-note{ margin-bottom:8px; font-weight:700; color:#000; }
.upload-row{ display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-bottom:18px; }
.file-input{ max-width:220px; font-size:14px; }

/* 新增：檔案預覽容器與項目 */
.preview-files{ display:flex; flex-direction:column; gap:10px; margin-top:12px; }
.preview-file-item{ display:flex; gap:16px; }

.btn-choose-file{
  background:#0057B8; border:1px solid #0057B8; border-radius:6px;
  min-height:44px; padding:0 16px; color:#fff; font-size:16px; font-weight:500;
  line-height:1.2; cursor:pointer; transition:filter .2s;
}
.btn-choose-file:hover{ filter:brightness(1.08); }

.preview-file-name{ margin-top:8px; font-size:16px;  color:#000; }
.link-preview{ color:#0066cc; text-decoration:underline; cursor:pointer; }
.link-preview:hover{ color:#004080; }

.add-item-row{ margin-top:16px; text-align:center; }
.btn-add-item{
  width:100%; max-width:1200px; background:#0057B8; border:1px solid #0057B8;
  border-radius:6px; min-height:50px; color:#fff; font-size:16px; font-weight:500;
  line-height:1.2; cursor:pointer; transition:filter .2s;
}
.btn-add-item:hover{ filter:brightness(1.08); }

/* === 已添加清單 === */
.added-list-wrapper{ border-top:1px solid #ccc; margin-top:24px; padding-top:16px; }
.added-list-header{ font-size:15px; font-weight:700; color:#000; margin-bottom:8px; }
.added-list-box{ background:#F8FBFF; border:1px solid #DCEDFF; border-radius:4px; padding:24px 16px; text-align:center; }
.empty-text{ color:#888; font-size:15px; }
.added-list-ul{ list-style:none; padding:0; margin:0; text-align:left; }
.added-item-row{ display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #ddd; padding:8px 0; font-size:15px; color:#000; }
.added-item-text{ flex:1; padding-right:12px; word-break:break-word; }
.added-item-text.indented{ padding-left:2.6em; position:relative; }

/* === 刪除 === */
.added-remove-btn,.remove-file-btn{
  background:transparent; border:1px solid #dc3545; border-radius:2px;
  font-size:14px; padding:4px 8px; cursor:pointer; line-height:1.2; color:#dc3545;
}
.added-remove-btn:hover,.remove-file-btn:hover{ background:#dc3545; color:#fff; }
.remove-file-btn{ margin-left:8px; }

/* === 底部動作 === */
.bottom-action-row{ margin-top:40px; }
.action-row{ display:flex; flex-wrap:wrap; gap:24px; justify-content:center; }
.primary-solid-btn,.primary-outline-btn{
  min-width:220px; border-radius:6px; font-size:16px; font-weight:500; line-height:50px;
  cursor:pointer; transition:filter .2s;
}
.primary-solid-btn{ background:#0057B8; color:#fff; border:1px solid #0057B8; }
.primary-outline-btn{ background:#fff; color:#0057B8; border:1px solid #0057B8; }
.primary-solid-btn:hover,.primary-outline-btn:hover{ filter:brightness(1.08); }

/* === 送出 === */
.submit-row{ text-align:center; margin-top:32px; }
.btn-submit-main{
  width:100%; max-width:500px; background:#0057B8; border:1px solid #0057B8;
  border-radius:6px; min-height:50px; color:#fff; font-size:18px; font-weight:600; transition:filter .2s;
}
.btn-submit-main:hover{ filter:brightness(1.08); }

/* ----------------- 驗證樣式 ----------------- */
.is-invalid {
  border-color: #d32f2f !important;
  box-shadow: 0 0 0 3px rgba(211, 47, 47, 0.15);
  background-color: #fff;
}
.group-invalid {
  border: 1px solid #d32f2f !important;
  border-radius: 6px;
  padding: 12px;
  background: rgba(211, 47, 47, 0.04);
}
.field-error {
  margin: 4px 0 0;
  font-size: 14px;
  color: #d32f2f;
  line-height: 1.4;
}

.current-user-banner{
  margin: -12px 0 24px;
  padding: 10px 12px;
  background: #f4f8ff;
  border: 1px solid #cfe3ff;
  color: #003a8c;
  border-radius: 6px;
  font-size: 16px;
}
.current-user-name{ font-weight: 700; color:#0057B8; }

.item-actions-row{ /* removed */ display:none; }
.item-reset-btn{ /* removed legacy btn style */ display:none; }
.item-reset-inline-btn{ margin-left:12px; background:#fff; border:1px solid #dc3545; color:#dc3545; border-radius:4px; padding:4px 10px; font-size:14px; cursor:pointer; line-height:1.2; }
.item-reset-inline-btn:hover{ background:#dc3545; color:#fff; }
.upload-section-title{ display:flex; align-items:center; flex-wrap:wrap; gap:6px; font-size:16px; margin:0 0 12px; }
.upload-section-name{ font-weight:700; }
.upload-section-qty{ font-weight:500; color:#000; }

.image-name-input {
  border: 1px solid #C7CFDA;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 14px;
  margin-right: 8px;
  min-width: 120px;
}
.preview-thumb {
  border-radius: 3px;
  border: 1px solid #eee;
}
</style>
