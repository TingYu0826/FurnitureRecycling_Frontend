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
                  :min="minDateStr"
              />
            </div>

            <!-- 放置資訊摘要確認區域 -->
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
                <!-- 家具類型下拉選單，切換時會顯示該 type 的 variants -->
                <select class="form-select furniture-select" v-model="currentType">
                  <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>

              <!-- 動態顯示當前家具類型的所有規格選項 -->
              <div class="sofa-row" v-for="variant in variantsByType[currentType] || []" :key="variant.itemId">
                 <!-- 家具規格資訊顯示 -->
                 <div class="sofa-info">
                   <div class="sofa-name">
                    {{ variant.itemName }}
                    <span class="sofa-size">（{{ variant.sizeText }}）</span>
                   </div>
                 </div>

                 <!-- 數量調整控制項 -->
                 <div class="sofa-qty-wrapper">
                   <!-- 減少數量按鈕 -->
                  <button class="qty-btn" type="button" @click="decQty(variant.itemId)">-</button>
                  <!-- 當前數量顯示 -->
                  <div class="qty-value">{{ stateByItemId[variant.itemId]?.qty || 0 }}</div>
                  <!-- 增加數量按鈕 -->
                  <button class="qty-btn" type="button" @click="incQty(variant.itemId)">+</button>
                  <!-- 單位顯示（沙發:張, 床架:個） -->
                  <div class="qty-unit">{{ currentType === '床架' ? '個' : '張' }}</div>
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
               <div class="upload-summary" v-if="totalPhotoCount > 0">
                <p class="upload-summary-text">
                  根據您選擇的數量，需要上傳
                  <strong>{{ totalPhotoCount }}</strong>
                  張照片
                </p>
              </div>

               <!-- 為每個有數量的家具規格顯示上傳區域（列出所有 type 中 qty>0 的項目） -->
              <div v-for="item in furnitureList" :key="item.itemId">
                <div v-if="(stateByItemId[item.itemId]?.qty || 0) > 0" class="individual-upload-section">
                  <h4 class="upload-section-title">
                    {{ item.itemName }} ({{ stateByItemId[item.itemId].qty }} {{ item.type === '床架' ? '個' : '張' }})
                  </h4>

                  <div class="upload-field">
                    <p class="upload-note">需要上傳 {{ stateByItemId[item.itemId].qty }} 張照片（JPG 或 PNG 格式，每張不超過5MB）</p>
                    <p class="upload-status">已上傳：{{ stateByItemId[item.itemId].previewUrls.length }} / {{ stateByItemId[item.itemId].qty }} 張</p>

                    <div class="upload-row">
                      <input
                        type="file"
                        :ref="el => setFileInputRef(item.itemId, el)"
                        class="file-input"
                        @change="(e) => onFileChange(e, item.itemId)"
                        style="display:none;"
                        multiple
                        accept="image/jpeg,image/jpg,image/png"
                      />
                      <button type="button" class="btn-choose-file" @click="triggerFileInput(item.itemId)">選擇照片 (可多選)</button>
                    </div>

                    <div v-if="stateByItemId[item.itemId].fileNames.length > 0" class="preview-files">
                      <div v-for="(name, idx) in stateByItemId[item.itemId].fileNames" :key="idx" class="preview-file-item">
                        <a :href="stateByItemId[item.itemId].previewUrls[idx]" target="_blank" rel="noopener noreferrer" class="preview-file-name link-preview">{{ name }}</a>
                        <button type="button" class="remove-file-btn" @click="removeFile(item.itemId, idx)">刪除</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
               <!-- 未選擇任何數量時的提示 -->
               <div v-if="totalPhotoCount === 0" class="no-quantity-hint">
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
import { createApplication } from '@/api/applications.js'
import * as publicLookup from '@/api/publicLookup.js'
import { fetchStationDetail } from '@/api/stations.js'  // 站點詳細資訊 API
import { supabase } from '@/api/supabaseClient.js'

// 路由實例
const router = useRouter()

// 站點下拉
const stationOptions = ref([])

// 表單資料
const form = reactive({
  userId: '', // 一開始先留空，啟動時會從 localStorage 或 authState 填入
  name: '',
  email: '',
  phone: '',
  stationId: '',
  address: '',
  date: ''
})

// 嘗試從 localStorage 載入先前登入的使用者，並把 userId 填回 form
try {
  const raw = localStorage.getItem('currentUser')
  if (raw) {
    const u = JSON.parse(raw)
    if (u?.userId) form.userId = u.userId
    // 如果 localStorage 有使用者資訊，一併回填姓名/信箱/電話到表單（方便顯示與編輯）
    if (u?.fullName) form.name = u.fullName
    else if (u?.name) form.name = u.name
    if (u?.email) form.email = u.email
    if (u?.phone) form.phone = u.phone
  }
} catch (e) {
  // ignore parse errors
}

// 日期：至少後天
const minDate = new Date()
minDate.setDate(minDate.getDate() + 2)
function formatDateLocal(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
const minDateStr = formatDateLocal(minDate)

// 格式化單位顯示的 helper（保留到 variantsByType 前面）
function formatDimension(val) {
  if (val === null || val === undefined) return '—'
  const n = Number(val)
  if (Number.isNaN(n)) return '—'
  // 四捨五入到小數第 2 位，並去掉多餘的 0
  return (Math.round(n * 100) / 100).toString()
}

// 新增：從後端撈的全部家具清單（原本的 allFurnitureItems）
const furnitureList = ref([]) // 每筆: { itemId, itemName, lengthM, widthM, heightM, type }
// 當前選擇的 type
const currentType = ref('')

// variantsByType 改成使用你要的格式：約 0.9m × 1.88m × 0.45m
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
      sizeText: `約 ${formatDimension(f.lengthM)}m × ${formatDimension(f.widthM)}m × ${formatDimension(f.heightM)}m`,
    })
  }
  return map
})

const typeOptions = computed(() => Object.keys(variantsByType.value))

// 每個 itemId 的狀態
const stateByItemId = reactive({})
function ensureItemState(itemId) {
  if (!stateByItemId[itemId]) {
    stateByItemId[itemId] = {
      qty: 0,
      fileNames: [],
      previewUrls: [],
      // optional: filePaths for remote deletion
      filePaths: []
    }
  }
  return stateByItemId[itemId]
}

// file input refs keyed by itemId
const fileInputRefs = ref({})
function setFileInputRef(itemId, el) {
  if (!el) return
  fileInputRefs.value[itemId] = el
}
function triggerFileInput(itemId) {
  const el = fileInputRefs.value[itemId]
  if (el) el.click()
}

// total photo count computed
const totalPhotoCount = computed(() =>
  Object.values(stateByItemId).reduce((sum, s) => sum + (s.qty || 0), 0)
)

// 「已添加項目」清單，用來顯示摘要（只是顯示用，不影響後端 payload）
const addedItems = ref([])

function addItem() {
  // 從目前 stateByItemId 把有 qty 的項目抓出來
  const temp = []
  for (const item of furnitureList.value) {
    const s = stateByItemId[item.itemId]
    if (s && s.qty > 0) {
      const unit = item.type === '床架' ? '個' : '張'
      temp.push({
        type: item.type,
        text: `${item.itemName} x ${s.qty} ${unit}`
      })
    }
  }

  // 依 type 分組，組成摘要格式
  const grouped = {}
  for (const t of temp) {
    if (!grouped[t.type]) grouped[t.type] = []
    grouped[t.type].push(t.text)
  }

  addedItems.value = Object.entries(grouped).map(([type, arr]) => ({
    catalogItem: { type },
    qtySummary: arr.join('，')
  }))
}

const itemSummaryText = computed(() => {
  if (!addedItems.value.length) return ''
  return addedItems.value
    .map(it => `${it.catalogItem.type}：${it.qtySummary}`)
    .join('；')
})

function removeItem(index) {
  addedItems.value.splice(index, 1)
}

// 數量控制函數：itemId-based
function incQty(itemId) {
  const s = ensureItemState(itemId)
  s.qty++
}
function decQty(itemId) {
  const s = ensureItemState(itemId)
  if (s.qty > 0) {
    s.qty--
    if (s.fileNames.length > s.qty) {
      s.fileNames = s.fileNames.slice(0, s.qty)
      s.previewUrls = s.previewUrls.slice(0, s.qty)
      s.filePaths = s.filePaths ? s.filePaths.slice(0, s.qty) : []
    }
  }
}

// 上傳檔案（itemId-based）
async function onFileChange(e, itemId) {
  const state = ensureItemState(itemId)
  const files = Array.from(e.target.files || [])
  const required = state.qty
  if (!required || required <= 0) {
    alert('請先選擇數量')
    return
  }

  const selected = files.slice(0, required)
  const validNames = []
  const validUrls = []
  const validPaths = []

  for (const file of selected) {
    // 1) 副檔名與格式檢查
    if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
      alert(`檔案 "${file.name}" 不是 JPG/PNG，將略過`)
      continue
    }
    if (file.size > 5 * 1024 * 1024) {
      alert(`檔案 "${file.name}" 超過 5MB，將略過`)
      continue
    }

    // 2) 產生「安全檔名」：移除中文、空白等特殊字元，只留英數與 _ -
    const originalName = file.name
    const dotIndex = originalName.lastIndexOf('.')
    const baseName = dotIndex >= 0 ? originalName.slice(0, dotIndex) : originalName
    const ext = dotIndex >= 0 ? originalName.slice(dotIndex + 1) : 'jpg'

    // 只保留 a-z A-Z 0-9 _ -，其他都拿掉
    const safeBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '')
    const finalBase = safeBase || 'file'

    const safeFileName = `${Date.now()}_${finalBase}.${ext}`
    const filePath = `uploads/${safeFileName}` // ✅ 不再直接用中文檔名當 key

    try {
      const { error } = await supabase
        .storage
        .from('recycle-uploads')
        .upload(filePath, file)

      console.log('Supabase upload result for', originalName, filePath, error)

      if (error) {
        console.error('Supabase upload error', error)
        alert(`上傳失敗：${originalName}`)
        continue
      }

      const { data: publicData } = supabase
        .storage
        .from('recycle-uploads')
        .getPublicUrl(filePath)
      const publicUrl = publicData?.publicUrl || ''

      // 將原始顯示名稱保留給使用者，實際 key 存 filePath
      validNames.push(originalName)
      validUrls.push(publicUrl)
      validPaths.push(filePath)
    } catch (err) {
      console.error('Upload exception', err)
      alert(`上傳失敗：${originalName}`)
    }
  }

  // 覆蓋 state
  state.fileNames = validNames
  state.previewUrls = validUrls
  state.filePaths = validPaths

  // 清 input 值，避免選同一檔案時 change 不觸發
  try { e.target.value = '' } catch (e2) { /* ignore */ }
}

function removeFile(itemId, idx) {
  const s = ensureItemState(itemId)
  if (s.fileNames && s.fileNames[idx]) s.fileNames.splice(idx, 1)
  if (s.previewUrls && s.previewUrls[idx]) s.previewUrls.splice(idx, 1)
  if (s.filePaths && s.filePaths[idx]) {
    // optional: delete remote file
    s.filePaths.splice(idx, 1)
    // we won't auto-delete remote by default; implement if desired
    // const removed = s.filePaths.splice(idx,1)[0]
    // await supabase.storage.from('recycle-uploads').remove([removed])
  }
}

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
function onDateChange() {
  // 目前日期變更不需要做額外的 API 呼叫
  if (!form.date) {
    // no-op：保留此判斷以便未來擴充
  }
}

/**
 * 計算屬性：放置資訊摘要文字
 * 根據用戶選擇的站點、日期、時段生成確認文字
 */
const placementSummaryText = computed(() => {
  if (!form.date || !form.stationId) return ''

  const stationObj = stationOptions.value.find(s => s.value === form.stationId)
  const stationLabel = stationObj ? stationObj.label : form.stationId

  const d = new Date(form.date)
  if (Number.isNaN(d.getTime())) return ''

  const prev = new Date(d)
  prev.setDate(d.getDate() - 1)
  const prevStr = formatDateLocal(prev)

  // 兩行文字，用 \n 換行，summary-line 的 CSS 有 white-space: pre-line
  return `於 ${form.date} 請將家具放置於「${stationLabel}」。\n並請在 ${prevStr} 17:00 前完成家具放置。`
})

// 提交申請函數
// 驗證表單完整性並調用 API 建立申請單，成功後跳轉到成案頁面
async function submitApplication() {
  if (!form.stationId) { alert('請選擇放置地區'); return }
  if (!form.date)      { alert('請選擇清運日期'); return }

  // collect items from furnitureList where state.qty > 0
  const items = []
  for (const item of furnitureList.value) {
    const s = stateByItemId[item.itemId]
    if (s && s.qty > 0) {
      items.push({
        furnitureItemId: item.itemId,
        itemName: item.itemName,
        quantity: s.qty,
        photos: (s.previewUrls || []).slice(0, s.qty)
      })
    }
  }

  if (items.length === 0) { alert('請至少添加一項家具到清運列表'); return }
  if (form.date < minDateStr) { alert('清運日期至少需為後天（請重新選擇）'); return }

  const totalItemsCount = items.reduce((sum, it) => sum + (it.quantity || 0), 0)

  const payload = {
    userId: form.userId,
    stationId: form.stationId,
    requestedDate: form.date,
    totalItems: totalItemsCount,
    suggestedVehicle: 'FLATBED',
    status: 'SUBMITTED',
    items
  }

  console.log('送出申請 payload:', payload)

  try {
    const data = await createApplication(payload)
    console.log('建立申請回應:', data)
    const appId = data.applicationId || data.id
    if (!appId) { alert('後端回應缺少申請單編號'); return }

    const stationLabel = (stationOptions.value.find(s => s.value === form.stationId)?.label) || form.stationId
    const draft = { stationId: form.stationId, stationLabel, address: form.address || '', requestedDate: form.date, items: payload.items }
    sessionStorage.setItem(`caseDraft:${appId}`, JSON.stringify(draft))
    sessionStorage.setItem('lastAppId', appId)
    router.push(`/case-created/${appId}`)
  } catch (err) {
    const status = err?.response?.status
    const data = err?.response?.data
    console.error('提交失敗:', status, data || err)
    const msg = data?.message || data?.error || (typeof data === 'string' ? data : '') || '申請送出失敗，請稍後再試。'
    alert(msg)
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

  // 重置各家具的數量與上傳狀態
  Object.keys(stateByItemId).forEach(key => {
    const s = stateByItemId[key]
    s.qty = 0
    s.fileNames = []
    s.previewUrls = []
    s.filePaths = []
  })

  // 清空摘要
  addedItems.value = []
}

// 初始化：載入站點和家具資料
onMounted(async () => {
  try {
    // 先讀登入資訊
    const raw = localStorage.getItem('currentUser')
    if (!raw) {
      alert('尚未登入，請先登入再申請')
      router.push('/login')
      return
    }

    const currentUser = JSON.parse(raw)
    if (!currentUser?.userId) {
      alert('登入資訊不完整（缺少 userId），請重新登入')
      router.push('/login')
      return
    }

    // ⭐ 把 userId 塞回 form，之後 submitApplication 就會送對的人
    form.userId = currentUser.userId

    // 再初始化站點 & 家具資料（保持你現在的寫法）
    const [resStations, resFurniture] = await Promise.all([
      publicLookup.fetchStations(),
      publicLookup.fetchFurnitureItems()
    ])

    stationOptions.value = resStations.data || []
    furnitureList.value = resFurniture.data || []

    const types = Object.keys(
      furnitureList.value.reduce((acc, f) => { acc[f.type] = true; return acc }, {})
    )
    currentType.value = types[0] || ''
  } catch (e) {
    console.error('初始化失敗', e)
    alert('初始化失敗，請重新整理或稍後再試')
  }
})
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
/* clickable preview link */
.link-preview{color:#0066cc;text-decoration:underline;cursor:pointer}
.link-preview:hover{color:#004080}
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
