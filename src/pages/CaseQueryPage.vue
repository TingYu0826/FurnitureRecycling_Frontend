<!--
  案件查詢頁面 (CaseQueryPage.vue)
  功能說明：
  1. 提供關鍵字搜尋功能，可搜尋案件編號、日期、狀態、定點、項目等
  2. 顯示案件詳細資訊，包含圖片、申請時間、清運地點、項目清單等
  3. 提供取消和編輯案件功能（僅限未審核狀態）
  4. 顯示派車進度追蹤
-->
<template>
  <div class="query-page-layout">
    <main class="query-content">
      <!-- 頁面標題區 -->
      <h1 class="page-title">案件查詢內容</h1>
      <p class="page-desc">要查詢所申請之大型廢家具案件處理狀態，可以使用關鍵字進行查詢。</p>

      <section class="query-outer-box">
        <div class="search-block">
          <!-- 搜尋區塊 -->
          <div class="search-card">
            <!-- 搜尋標題 -->
            <div class="search-header-row">
              <img :src="searchIcon" alt="" class="search-icon" />
              <span class="search-title">關鍵字搜尋</span>
            </div>

            <!-- 搜尋輸入框 -->
            <input
                class="search-input"
                type="text"
                placeholder="請輸入關鍵字（案件編號、日期、狀態、定點、項目）"
                v-model="keyword"
                @keyup.enter="doSearch"
            />
            <!-- 搜尋按鈕 -->
            <button class="btn-search" type="button" @click="doSearch" :disabled="isSearching">
              <span v-if="isSearching" class="search-spinner">⟳</span>
              {{ isSearching ? '搜尋中...' : '搜 尋' }}
            </button>
          </div>

          <!-- 案件結果顯示卡 (有搜尋結果時顯示) -->
          <div class="case-card-wrapper" v-if="hasSearchResult">
            <div class="case-card">
              <!-- 案件標題區：案件編號 + 狀態 -->
              <div class="case-card-head">
                <div class="case-id-row">
                  <span class="case-id-label">案件編號：</span>
                  <span class="case-id-value">{{ caseData.caseId || '—' }}</span>
                </div>
                <div class="status-badge">{{ caseData.statusText || '—' }}</div>
              </div>

              <div class="case-divider-line"></div>

              <!-- 案件詳細資訊區 -->
              <div class="case-body">
                <!-- 項目圖片區 -->
                <div class="case-info-row top-align">
                  <div class="case-info-label">項目圖片：</div>
                  <div class="case-info-value">
                    <!-- 無圖片時顯示預設圖片 -->
                    <div v-if="caseData.photos.length === 0" class="photo-box">
                      <div class="photo-placeholder-text">範例圖片</div>
                    </div>
                    <!-- 有圖片時顯示圖片集 -->
                    <div v-else class="photo-gallery">
                      <div v-for="(photo, idx) in caseData.photos" :key="idx" class="photo-item">
                        <div class="photo-box uploaded">
                          <!-- 圖片顯示，錯誤時觸發 handleImageError -->
                          <img :src="photo.url" :alt="'照片' + (idx+1)" class="photo-image" @error="handleImageError" />
                        </div>
                        <div class="photo-label">照片 {{ idx+1 }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 申請時間資訊 -->
                <div class="case-info-row">
                  <div class="case-info-label">案件申請時間：</div>
                  <div class="case-info-value">{{ caseData.applyTime || '—' }}</div>
                </div>

                <!-- 清運定點資訊 -->
                <div class="case-info-row">
                  <div class="case-info-label">清運定點：</div>
                  <div class="case-info-value">{{ caseData.location || '—' }}</div>
                </div>

                <!-- 預約清運日期 -->
                <div class="case-info-row">
                  <div class="case-info-label">預約清運日期：</div>
                  <div class="case-info-value">{{ caseData.pickupDate || '—' }}</div>
                </div>

                <!-- 清運時段 -->
                <div class="case-info-row">
                  <div class="case-info-label">清運時段：</div>
                  <div class="case-info-value">{{ caseData.scheduleText || '—' }}</div>
                </div>

                <!-- 清運項目清單 -->
                <div class="case-info-row last-row">
                  <div class="case-info-label">清運項目：</div>
                  <div class="case-info-value">
                    <ul class="item-list">
                      <li v-for="(item, idx) in caseData.items" :key="idx" class="item-line">{{ item }}</li>
                    </ul>
                  </div>
                </div>

                <!-- 操作按鈕區：取消案件 / 編輯案件 (僅未審核狀態可操作) -->
                <div class="action-row">
                  <button type="button" class="btn-cancel" @click="cancelCase" :disabled="caseData.statusText !== '未審核'">取 消</button>
                  <button type="button" class="btn-edit" @click="editCase" :disabled="caseData.statusText !== '未審核'">編 輯</button>
                </div>
              </div>
            </div>

            <!-- 派車進度追蹤區塊 -->
            <div class="dispatch-block">
              <!-- 派車進度標題 -->
              <div class="dispatch-header">
                <img :src="carIcon" alt="" class="dispatch-icon" />
                <span class="dispatch-title">派車進度</span>
              </div>

              <div class="dispatch-steps-wrapper">
                <!-- 派車進度步驟 (可收合/展開) -->
                <div class="dispatch-steps" v-show="expanded">
                  <!-- 受理通知步驟 -->
                  <div class="dispatch-step">
                    <div class="dispatch-bar" :class="{ completed: isStepCompleted('受理通知') }"></div>
                    <div class="dispatch-label">受理通知</div>
                  </div>
                  <!-- 出發步驟 -->
                  <div class="dispatch-step">
                    <div class="dispatch-bar" :class="{ completed: isStepCompleted('出發') }"></div>
                    <div class="dispatch-label">出發</div>
                  </div>
                  <!-- 進行中步驟 -->
                  <div class="dispatch-step">
                    <div class="dispatch-bar" :class="{ completed: isStepCompleted('進行中') }"></div>
                    <div class="dispatch-label">進行中</div>
                  </div>
                  <!-- 抵達處理步驟 -->
                  <div class="dispatch-step">
                    <div class="dispatch-bar" :class="{ completed: isStepCompleted('抵達處理') }"></div>
                    <div class="dispatch-label">抵達處理</div>
                  </div>
                </div>

                <!-- 收合/展開控制按鈕 -->
                <div class="dispatch-collapse-row">
                  <button type="button" class="btn-collapse" @click="toggleExpand">{{ expanded ? '收合 ▲' : '展開 ▼' }}</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 無搜尋結果時的提示訊息 -->
          <div v-else class="case-card-wrapper">
            <div class="case-card">
              <div class="case-body">目前查無任何申請資料。</div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- 返回頂部按鈕 -->
    <ScrollTopButton />
    <!-- 浮動聊天機器人 -->
    <FloatingChatbot />
  </div>
</template>

<script setup>
// Vue 3 Composition API 引入
import { ref, reactive, onMounted } from 'vue'

// 靜態資源引入
import searchIcon from '../assets/querypage/search.png'
import carIcon from '../assets/querypage/car.png'

// 共用組件引入
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'
import FloatingChatbot from '@/components/common/FloatingChatbot.vue'

// API 函數引入
import { getApplicationById, getAllApplications } from '@/api/applications.js'
import { fetchStationDetail } from '@/api/stations.js'
import { fetchSchedulesByDate } from '@/api/publicLookup.js'

// 響應式資料定義
const keyword = ref('') // 搜尋關鍵字
const expanded = ref(false) // 派車進度區塊是否展開 (預設收合)
const isSearching = ref(false) // 是否正在搜尋中
const hasSearchResult = ref(false) // 是否有搜尋結果

// 案件資料物件 (響應式)
const caseData = reactive({
  caseId: '',           // 案件編號
  statusText: '',       // 案件狀態文字
  applyTime: '',        // 申請時間
  location: '',         // 清運地點
  pickupDate: '',       // 預約清運日期
  scheduleText: '',     // 清運時段文字
  items: [],            // 清運項目清單
  photos: [],           // 項目照片清單
  dispatchProgress: []  // 派車進度
})

// 全域資料暫存
let allApps = []        // 所有申請案件
let enrichedIndex = []  // 建立搜尋索引的案件資料

/**
 * 狀態代碼轉換為中文文字
 * @param {string} s - 狀態代碼
 * @returns {string} - 中文狀態文字
 */

function statusToText(s) {
  return s === 'SUBMITTED' ? '未審核'
      : s === 'SCHEDULED' ? '已排程'
          : s === 'IN_PROGRESS' ? '處理中'
              : s === 'COMPLETED' ? '已完成'
                  : s === 'CANCELLED' ? '已取消'
                      : (s || '—')
}

/**
 * 從 sessionStorage 讀取草稿資料
 * @param {string} id - 案件ID
 * @returns {Object|null} - 草稿資料或 null
 */
function readDraft(id) {
  try { return JSON.parse(sessionStorage.getItem(`caseDraft:${id}`) || 'null') }
  catch { return null }
}

/**
 * 建立搜尋索引，包含案件的完整資訊供搜尋使用
 * @param {Array} appList - 案件清單
 */

async function buildEnrichedIndex(appList) {
  const result = []
  for (const a of appList) {
    const id = a.applicationId || a.id
    const draft = readDraft(id)

    // 獲取站點名稱
    let stationLabel = ''
    if (draft?.stationLabel) stationLabel = draft.stationLabel
    else if (a.stationId) {
      try {
        const detail = await fetchStationDetail(a.stationId)
        stationLabel = detail?.data?.name || detail?.data?.label || a.stationId
      } catch { stationLabel = a.stationId }
    }

    // 獲取時段標籤
    let scheduleLabel = ''
    const dateStr = a.requestedDate || a.requested_date || draft?.requestedDate
    const scheduleId = a.scheduleId || a.schedule_id || draft?.scheduleId
    if (draft?.scheduleLabel) scheduleLabel = draft.scheduleLabel
    else if (dateStr && scheduleId) {
      try {
        const sch = await fetchSchedulesByDate(dateStr)
        scheduleLabel = (sch?.data || []).find(s => s.value === scheduleId)?.label || ''
      } catch {}
    }

    // 獲取項目名稱清單
    const itemNames = []
    if (Array.isArray(a.items) && a.items.length) {
      for (const it of a.items) itemNames.push(it.itemName || it.name || it.furnitureName || '項目')
    } else if (Array.isArray(draft?.items)) {
      for (const it of draft.items) itemNames.push(it.itemName || '項目')
    }

    // 建立可搜尋的字串 (包含所有關鍵資訊)
    const searchable = [
      id,
      statusToText(a.status),
      a.requestedDate || a.requested_date || '',
      stationLabel || '',
      scheduleLabel || '',
      itemNames.join(' ')
    ].join(' ').toLowerCase()

    result.push({ raw: a, id, stationLabel, scheduleLabel, itemNames, searchable })
  }
  enrichedIndex = result
}

/**
 * 將案件資料轉換為顯示格式
 * @param {Object} data - 原始案件資料
 */

async function toView(data) {
  const id = data.applicationId || data.id || ''
  caseData.caseId = id || '—'
  caseData.statusText = statusToText(data.status)

  // 處理建立時間格式
  const created = data.createdAt || data.created_at || data.submitTime || data.applicationTime || ''
  if (created) {
    try {
      const d = new Date(created)
      caseData.applyTime = d.toLocaleString('zh-TW', { year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit' })
    } catch {
      caseData.applyTime = String(created).replace('T',' ').slice(0,19)
    }
  } else caseData.applyTime = '—'

  // 處理預約日期格式
  const reqDate = data.requestedDate || data.requested_date || data.pickupDate || data.date || ''
  if (reqDate) {
    try { caseData.pickupDate = new Date(reqDate).toISOString().slice(0,10) }
    catch { caseData.pickupDate = String(reqDate).slice(0,10) }
  } else caseData.pickupDate = '—'

  const draft = readDraft(id)

  // 處理站點名稱和地址資訊
  let stationName, stationAddr
  if (data.stationId) {
    try {
      const detail = await fetchStationDetail(data.stationId)
      stationName = detail?.data?.name || detail?.data?.label || data.stationId
      stationAddr = detail?.data?.address || ''
    } catch { stationName = data.stationId }
  } else if (draft?.stationId) {
    stationName = draft.stationLabel || draft.stationId
    stationAddr = draft.address || ''
  } else if (data.station && typeof data.station === 'object') {
    stationName = data.station.name || data.station.label || ''
    stationAddr = data.station.address || ''
  } else {
    stationName = data.stationName || data.station_name || data.locationName || ''
    stationAddr = data.stationAddress || data.station_address || data.address || ''
  }
  caseData.location = stationAddr ? `${stationName}（${stationAddr}）` : (stationName || '(資料不完整，請聯絡客服)')

  // 處理時段文字
  let scheduleText = ''
  const scheduleId = data.scheduleId || data.schedule_id || draft?.scheduleId
  const dateForSchedule = caseData.pickupDate || draft?.requestedDate
  if (draft?.scheduleLabel) scheduleText = draft.scheduleLabel
  else if (scheduleId && dateForSchedule) {
    try {
      const sch = await fetchSchedulesByDate(dateForSchedule)
      const found = (sch?.data || []).find(s => s.value === scheduleId)
      scheduleText = found?.label || ''
    } catch {}
  }
  caseData.scheduleText = scheduleText || '（尚未同步）'

  // 處理項目清單和照片
  const items = []
  const photos = []
  if (Array.isArray(data.items) && data.items.length) {
    for (const it of data.items) {
      const name = it.itemName || it.name || it.furnitureName || '項目'
      const qty  = it.quantity ?? it.qty ?? 1
      const unit = name.includes('沙發') ? '張' : (name.includes('床架') ? '個' : '件')
      items.push(`${name} x ${qty} ${unit}`)
      if (Array.isArray(it.photos)) photos.push(...it.photos.filter(p => typeof p === 'string').map(url => ({ url })))
    }
  } else if (Array.isArray(draft?.items)) {
    for (const it of draft.items) {
      const name = it.itemName || '項目'
      const qty  = it.quantity ?? 1
      const unit = name.includes('沙發') ? '張' : (name.includes('床架') ? '個' : '件')
      items.push(`${name} x ${qty} ${unit}`)
      if (Array.isArray(it.photos)) photos.push(...it.photos.filter(p => typeof p === 'string').map(url => ({ url })))
    }
  }
  caseData.items = items.length ? items : ['(項目資料尚未同步，請聯絡客服確認)']
  caseData.photos = photos
  hasSearchResult.value = true

  // 顯示任何案件時都重設派車進度為收合狀態
  expanded.value = false
}

/**
 * 根據案件ID載入單筆案件資料
 * @param {string} id - 案件ID
 */

async function loadById(id) {
  try {
    const app = await getApplicationById(id)
    if (!app) { hasSearchResult.value = false; return }
    await toView(app)
  } catch (e) {
    console.error('依 ID 載入失敗:', e)
    hasSearchResult.value = false
  }
}

/**
 * 頁面載入時執行的初始化邏輯
 * 1. 載入所有申請案件
 * 2. 優先顯示 sessionStorage 中記錄的最後一筆案件
 * 3. 否則顯示最新的一筆案件
 * 4. 建立搜尋索引
 */
onMounted(async () => {
  console.debug('[CaseQuery] mounted → 讀取 /api/applications')
  isSearching.value = true
  try {
    // 獲取所有申請案件
    const res = await getAllApplications()
    allApps = Array.isArray(res) ? res : (res?.data || [])
    // 按建立時間降序排序 (最新的在前)
    allApps.sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

    // 檢查是否有記錄的最後案件ID
    const lastId = sessionStorage.getItem('lastAppId')
    if (lastId) {
      await loadById(lastId)
    } else if (allApps.length) {
      await toView(allApps[0])
    } else {
      hasSearchResult.value = false
    }

    // 建立搜尋索引
    await buildEnrichedIndex(allApps)
  } catch (e) {
    console.error('初始載入失敗:', e)
    hasSearchResult.value = false
  } finally {
    isSearching.value = false
  }
})

/**
 * 關鍵字搜尋主函數
 * 支援兩種搜尋模式：
 * 1. UUID 格式：直接調用 API 查詢單筆
 * 2. 一般關鍵字：在本地索引中搜尋匹配項目
 */
async function doSearch() {
  if (isSearching.value) return
  isSearching.value = true
  try {
    const kwRaw = keyword.value.trim()
    const kw = kwRaw.toLowerCase()

    // 空關鍵字時顯示最新案件
    if (!kw) {
      if (!allApps.length) {
        const res = await getAllApplications()
        allApps = Array.isArray(res) ? res : (res?.data || [])
        allApps.sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      }
      if (allApps.length) await toView(allApps[0]); else hasSearchResult.value = false
      return
    }

    // 判斷是否為 UUID 格式 (直接查詢單筆)
    const looksLikeId = /^[0-9a-fA-F-]{20,}$/.test(kwRaw)
    if (looksLikeId) { await loadById(kwRaw); return }

    // 在搜尋索引中查找匹配項目
    if (!enrichedIndex.length) await buildEnrichedIndex(allApps)

    const hit = enrichedIndex.find(e => e.searchable.includes(kw))
    if (hit) await toView(hit.raw)
    else {
      // 在草稿資料中搜尋
      const lastId = sessionStorage.getItem('lastAppId')
      const draft = lastId ? readDraft(lastId) : null
      const draftText = draft ? [
        lastId, draft.stationLabel || '', draft.scheduleLabel || '',
        (draft.items || []).map(it => it.itemName || '').join(' ')
      ].join(' ').toLowerCase() : ''
      if (draft && draftText.includes(kw)) await loadById(lastId)
      else alert(`查無符合關鍵字「${kwRaw}」的案件`)
    }
  } catch (e) {
    console.error('搜尋錯誤:', e)
    alert('搜尋失敗，請稍後再試')
  } finally {
    isSearching.value = false
  }
}

/**
 * 取消案件功能 (僅限未審核狀態)
 * 目前為前端示意，需要串接實際的取消 API
 */
async function cancelCase() {
  if (caseData.statusText !== '未審核') { alert('只有「未審核」狀態的案件才能取消'); return }
  const ok = confirm(`確定要取消案件 ${caseData.caseId} 嗎？`)
  if (!ok) return
  alert('此為前端示意，請串接取消 API')
}

/**
 * 編輯案件功能 (僅限未審核狀態)
 * 跳轉到申請頁面並帶入編輯參數
 */
function editCase() {
  if (caseData.statusText !== '未審核') { alert('只有「未審核」狀態的案件才能編輯'); return }
  window.location.href = `/apply?edit=${caseData.caseId}`
}

// UI 相關的輔助函數

/**
 * 切換派車進度區塊的展開/收合狀態
 */
function toggleExpand() { expanded.value = !expanded.value }

/**
 * 處理圖片載入錯誤
 * @param {Event} e - 錯誤事件
 */
function handleImageError(e) {
  e.target.style.display = 'none'
  e.target.parentElement.innerHTML = '<div class="photo-placeholder-text">圖片載入失敗</div>'
}

/**
 * 檢查派車步驟是否已完成
 * @param {string} stepName - 步驟名稱
 * @returns {boolean} - 是否已完成
 */
function isStepCompleted(stepName) {
  return caseData.dispatchProgress && caseData.dispatchProgress.includes(stepName)
}
</script>

<style scoped>
/*
  案件查詢頁面樣式
  包含響應式設計，支援桌面版和行動版顯示
  主要區塊：搜尋區、案件資訊卡、派車進度等
*/
.query-page-layout{background:#ffffff;font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#1a1a1a;line-height:1.5}
.query-content{max-width:900px;width:100%;margin:0 auto;padding:20px 20px 80px}
.page-title{text-align:center;font-size:32px;font-weight:700;color:#000;line-height:1.3;margin:40px 0 16px;letter-spacing:.1em}
.page-desc{text-align:center;font-size:15px;color:#000;line-height:1.5;margin-bottom:32px}
.query-outer-box{background-color:#D0E7FF;border-radius:8px;padding:32px 40px 40px}
.search-block{display:flex;flex-direction:column;gap:24px}
.search-card{background-color:transparent;border:none;border-radius:8px;padding:20px;max-width:360px;box-shadow:none}
.search-header-row{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;color:#0057B8;margin-bottom:12px}
.search-icon{width:60px;height:60px;object-fit:contain}
.search-title{font-size:24px;font-weight:700;color:#0057B8}
.search-input{width:100%;border:1px solid #000;border-radius:4px;padding:6px 8px;font-size:16px;line-height:1.4;color:#000;margin-bottom:12px}
.btn-search{width:140px;height:44px;background-color:#0057B8;border:1px solid #0057B8;border-radius:4px;font-size:16px;font-weight:500;color:#fff;line-height:1.2;cursor:pointer;transition:all .2s ease;display:flex;align-items:center;justify-content:center;gap:6px;padding:12px 16px;margin:0;box-shadow:0 2px 4px rgba(0,87,184,.2)}
.btn-search:hover:not(:disabled){background-color:#004494;border-color:#004494;box-shadow:0 4px 8px rgba(0,87,184,.3);transform:translateY(-1px)}
.btn-search:active:not(:disabled){transform:translateY(0);box-shadow:0 2px 4px rgba(0,87,184,.2)}
.btn-search:disabled{background-color:#B0BEC5;border-color:#B0BEC5;color:#fff;cursor:not-allowed;box-shadow:none;transform:none}
.search-spinner{display:inline-block;animation:spin 1s linear infinite}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.case-card-wrapper{background-color:transparent}
.case-card{background-color:#fff;border-radius:8px;padding:0}
.case-card-head{display:flex;flex-wrap:nowrap;align-items:flex-start;justify-content:space-between;padding:16px;font-size:15px;line-height:1.4;color:#000}
.case-id-row{display:flex;flex-wrap:wrap;gap:4px}
.case-id-label{font-weight:500;color:#000}
.case-id-value{font-weight:400;color:#000}
.status-badge{border:1px solid #0057B8;color:#0057B8;background-color:#fff;border-radius:2px;font-size:14px;font-weight:500;line-height:1.2;padding:6px 12px;white-space:nowrap}
.case-divider-line{border-top:1px solid #D9D9D9;margin:0}
.case-body{padding:16px;font-size:15px;line-height:1.4;color:#000}
.case-info-row{display:flex;flex-wrap:nowrap;align-items:flex-start;padding:12px 0;font-size:15px;line-height:1.4;color:#000}
.last-row{padding-bottom:0}
.top-align{align-items:flex-start}
.case-info-label{flex:0 0 140px;font-weight:500;color:#000;line-height:1.4;text-align:left;font-size:15px;white-space:nowrap}
.case-info-value{flex:1 1 auto;font-weight:400;color:#000;word-break:break-word;font-size:15px;line-height:1.5}
.photo-gallery{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}
.photo-item{display:flex;flex-direction:column;align-items:center;gap:6px}
.photo-box{width:64px;height:80px;border:1px solid #C7CFDA;border-radius:4px;background-color:#F5F7FA;display:flex;align-items:center;justify-content:center;color:#6B6B6B;font-size:12px;line-height:1.4;text-align:center;overflow:hidden}
.photo-box.uploaded{border-color:#0057B8;background-color:#fff}
.photo-image{width:100%;height:100%;object-fit:cover;border-radius:3px}
.photo-label{font-size:12px;color:#666;text-align:center;line-height:1.2}
.photo-placeholder-text{pointer-events:none;user-select:none}
.action-row{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:16px;padding-top:16px}
.btn-cancel{background-color:#0057B8;border:1px solid #0057B8;border-radius:4px;min-width:90px;min-height:40px;font-size:15px;color:#fff;font-weight:500;line-height:1.2;cursor:pointer;transition:filter .2s ease}
.btn-cancel:hover:not(:disabled){filter:brightness(1.08)}
.btn-cancel:disabled{background-color:#B0BEC5;border-color:#B0BEC5;color:#fff;cursor:not-allowed;opacity:.6}
.btn-edit{background-color:#fff;border:1px solid #0057B8;border-radius:4px;min-width:90px;min-height:40px;font-size:15px;color:#0057B8;font-weight:500;line-height:1.2;cursor:pointer;transition:filter .2s ease}
.btn-edit:hover:not(:disabled){filter:brightness(1.08);background-color:#eef5ff}
.btn-edit:disabled{background-color:#f5f5f5;border-color:#B0BEC5;color:#B0BEC5;cursor:not-allowed;opacity:.6}
.dispatch-block{background-color:#fff;border-radius:8px;margin-top:16px;padding:16px}
.dispatch-header{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;color:#0057B8;margin-bottom:16px;padding-left:0}
.dispatch-icon{width:60px;height:60px;object-fit:contain}
.dispatch-title{font-size:24px;font-weight:700;color:#0057B8}
.dispatch-steps-wrapper{display:flex;flex-direction:column;gap:16px}
.dispatch-steps{display:flex;flex-wrap:wrap;justify-content:center;gap:24px}
.dispatch-step{text-align:center;min-width:70px}
.dispatch-bar{width:70px;height:8px;background-color:#D9D9D9;border-radius:4px;margin:0 auto 8px;transition:background-color .3s ease}
.dispatch-bar.completed{background-color:#0057B8}
.dispatch-label{font-size:14px;color:#000;line-height:1.2}
.dispatch-collapse-row{text-align:center}
.btn-collapse{background-color:#EFEFEF;border:1px solid #C0C0C0;border-radius:4px;padding:6px 12px;font-size:14px;line-height:1.2;color:#000;cursor:pointer}
@media (max-width:768px){
  .query-content{padding:16px 16px 60px}
  .page-title{font-size:28px;margin:32px 0 12px}
  .page-desc{font-size:14px;margin-bottom:24px}
  .query-outer-box{padding:24px 24px 32px}
  .search-card{max-width:100%}
  .case-card-head{flex-direction:column;gap:8px}
  .case-info-row{flex-direction:column;align-items:flex-start}
  .case-info-label{flex:0 0 auto;font-size:14px;margin-bottom:4px}
  .case-info-value{font-size:14px}
  .dispatch-steps{gap:16px}
  .dispatch-step{min-width:60px}
  .dispatch-bar{width:60px}
}
@media (max-width:480px){
  .page-title{font-size:24px}
  .dispatch-label{font-size:13px}
  .btn-collapse{font-size:13px}
}
</style>
