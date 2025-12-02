<template>
  <!-- 案件成立頁面，顯示申請成功後的案件資訊與摘要 -->
  <div class="case-page-layout">
    <main class="case-content">
      <!-- 流程條：第 3 步 -->
      <ProcessSteps :activeStep="3" />
      <h1 class="page-title">案件成立</h1>

      <section class="case-outer-box">
        <div class="case-card">
          <!-- 資料載入狀態顯示 -->
          <div v-if="loading" class="loading">資料載入中…</div>
          <div v-else-if="error" class="error">載入失敗：{{ error }}</div>

          <template v-else>
            <!-- 案件編號顯示 -->
            <div class="case-row">
              <span class="case-label">案件編號：</span>
              <span class="case-value">{{ view.caseId }}</span>
            </div>

            <div class="divider-line"></div>

            <!-- 項目圖片區塊 -->
            <div class="case-row top-align">
              <span class="case-label">項目圖片：</span>
              <div class="case-value">
                <div v-if="!view.items.length" class="photo-gallery">
                  <div class="photo-item">
                    <div class="photo-box">
                      <div class="photo-placeholder-text">尚無圖片</div>
                    </div>
                  </div>
                </div>
                <div v-else class="photo-gallery">
                  <div v-for="item in view.items" :key="item.itemId" class="photo-item">
                    <div v-for="image in item.images" :key="image.imageId" class="case-image-block">
                      <div class="photo-box uploaded">
                        <img :src="image.imageUrl" :alt="image.imageName || '項目圖片'" class="photo-image" @error="handleImageError" />
                      </div>
                      <div class="image-name">
                        {{ image.imageName || "未提供名稱" }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 申請時間、地點、預約日期、清運項目等摘要資訊 -->
            <div class="case-row">
              <span class="case-label">申請時間：</span>
              <span class="case-value">{{ view.applyTime }}</span>
            </div>

            <div class="case-row">
              <span class="case-label">清運定點：</span>
              <span class="case-value">{{ view.location }}</span>
            </div>

            <div class="case-row">
              <span class="case-label">預約清運日期：</span>
              <span class="case-value">{{ view.pickupDate }}</span>
            </div>

            <div class="case-row last-row">
              <span class="case-label">清運項目：</span>
              <div class="case-value">
                <ul class="item-list">
                  <li v-for="item in view.items" :key="item.itemId" class="item-line">{{ item.itemName }} x {{ item.quantity }}</li>
                </ul>
              </div>
            </div>
          </template>
        </div>
      </section>

      <div class="finish-row">
        <button class="btn-finish-main" type="button" @click="goHome">完 成</button>
      </div>
    </main>

    <ScrollTopButton />

  </div>
</template>

<script setup>
// =========================
// 【Vue 3 Composition API】響應式與路由工具
// =========================
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// =========================
// 【共用元件】流程條、回頂按鈕
// =========================
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
// =========================
// 【API 匯入】案件查詢、站點查詢
// =========================
import { getApplicationById } from '@/api/applications.js' // 取得案件資料

// =========================
// 【響應式】路由、狀態、錯誤、資料
// =========================
const route = useRoute()
const router = useRouter()

const loading = ref(true) // 載入狀態
const error = ref('')     // 錯誤訊息

// 【響應式】案件顯示用資料
const view = reactive({
  caseId: '',      // 案件編號
  applyTime: '',   // 申請時間
  location: '',    // 清運定點
  pickupDate: '',  // 預約清運日期
  items: []       // 清運項目摘要
})

// =========================
// 【資料轉換】將後端回傳資料轉為畫面顯示格式
// =========================
async function mapResponseToView(data) {
  // 除錯用：印出後端原始資料
  console.log('後端回傳的完整資料:', JSON.stringify(data, null, 2))
  view.caseId = data.applicationId || data.id || '(無編號)'

  // 嘗試從 sessionStorage 取得草稿（若有）
  let draft = null
  try {
    const raw = sessionStorage.getItem(`caseDraft:${view.caseId}`)
    if (raw) draft = JSON.parse(raw)
  } catch {}

  // 申請時間格式化
  const created = data.createdAt || data.created_at || data.submitTime || data.applicationTime || ''
  if (created) {
    try {
      const date = new Date(created)
      view.applyTime = date.toLocaleString('zh-TW', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      })
    } catch {
      view.applyTime = created.toString().replace('T', ' ').slice(0, 19)
    }
  } else {
    view.applyTime = '(無資料)'
  }

  // 預約清運日期格式化
  const reqDate = data.requestedDate || data.requested_date || data.pickupDate || data.date || draft?.requestedDate || ''
  if (reqDate) {
    try { view.pickupDate = new Date(reqDate).toISOString().slice(0, 10) }
    catch { view.pickupDate = reqDate.toString().slice(0, 10) }
  } else {
    view.pickupDate = '(無資料)'
  }

  // 清運定點（站點名稱＋地址）
  let stationName
  let stationAddr
  const effStationId = (data.stationId ?? (draft && draft.stationId) ?? null)
  if (effStationId !== null && effStationId !== '') {
    try {
      // 【API 串接】取得站點詳細
      const stationDetail = await fetchStationDetail(effStationId)
      if (stationDetail && stationDetail.data) {
        stationName = stationDetail.data.name || stationDetail.data.stationName || stationDetail.data.label || effStationId
        stationAddr = stationDetail.data.address || (draft && draft.address) || ''
      } else {
        stationName = (draft && draft.stationLabel) || effStationId
        stationAddr = (draft && draft.address) || ''
      }
    } catch {
      stationName = (draft && draft.stationLabel) || effStationId
      stationAddr = (draft && draft.address) || ''
    }
  } else {
    if (data.station && typeof data.station === 'object') {
      stationName = data.station.name || data.station.stationName || data.station.label || ''
      stationAddr = data.station.address || ''
    } else {
      stationName = data.stationName || data.station_name || data.locationName || (draft && draft.stationLabel) || ''
      stationAddr = data.stationAddress || data.station_address || data.address || (draft && draft.address) || ''
    }
  }
  view.location = stationAddr ? `${stationName}（${stationAddr}）` : (stationName || '(資料不完整，請聯絡客服)')

  // 清運時段欄位已移除：不再顯示或使用 timeSlot

  // 清運項目與照片彙整
  const effItems = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : ((draft && Array.isArray(draft.items) && draft.items.length > 0) ? draft.items : null)

  if (effItems) {
    view.items = effItems.map(it => {
      const name = it.itemName || it.name || it.furnitureName || '項目'
      const qty = it.quantity ?? it.qty ?? 1
      const unit = name.includes('沙發') ? '張' : (name.includes('床架') ? '個' : '件')
      return `${name} x ${qty} ${unit}`
    })
    // 彙整所有照片 URL
    const photos = []
    for (const it of effItems) {
      if (Array.isArray(it.photos)) photos.push(...it.photos.filter(p => typeof p === 'string' && p))
    }
    view.photos = photos
  } else if (data.items === null || data.items === undefined) {
    view.items = ['(項目資料尚未同步，請聯絡客服確認)']
  } else {
    view.items = ['(無項目資料)']
  }
}

// =========================
// 【生命週期】頁面掛載時自動查詢案件資料
// =========================
onMounted(async () => {
  const id = route.params.id
  if (!id) {
    error.value = '網址缺少案件編號'
    loading.value = false
    return
  }
  try {
    // 【API 串接】取得案件資料
    console.log('正在載入案件編號:', id)
    const data = await getApplicationById(id)
    console.log('後端回傳資料:', data)
    if (!data) { error.value = '後端未回傳資料'; return }
    await mapResponseToView(data)
  } catch (e) {
    console.error('載入案件失敗:', e)
    error.value = e.message || '載入案件資料失敗'
  } finally {
    loading.value = false
  }
})

// =========================
// 【方法】返回首頁
// =========================
function goHome() { router.push({ path: '/' }) }

// =========================
// 【方法】圖片載入失敗時顯示預設訊息
// =========================
function handleImageError(event) {
  event.target.style.display = 'none'
  event.target.parentElement.innerHTML = '<div class="photo-placeholder-text">圖片載入失敗</div>'
}
</script>

<style scoped>
/* 基本佈局樣式 */
.case-page-layout{
  background:#ffffff;
  font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;
  color:#1a1a1a;
  line-height:1.5;
  width: 100%;
  min-width: 0;
  overflow-x: hidden; /* 防止水平滾動 */
}

.case-content{
  max-width:900px;
  width:100%;
  margin:0 auto;
  padding:20px 20px 80px;
  box-sizing: border-box;
  min-width: 0; /* 防止 flex 子元素溢出 */
}

.page-title{
  text-align:center;
  font-size:32px;
  font-weight:700;
  color:#000;
  line-height:1.3;
  margin:80px 0 40px;
  letter-spacing:.1em;
  word-wrap: break-word;
}

.case-outer-box{
  background-color:#DCEDFF;
  border-radius:8px;
  padding:30px 30px 30px 30px;/* ↑↓ 加厚，上下 30px，左右 30px */
  width: 100%;
  box-sizing: border-box;
  min-width: 0;
}

.case-card{
  background-color:#fff;
  border-radius:8px;
  padding:24px 20px;
  border:1px solid #D8E6FF;
  width: 100%;
  box-sizing: border-box;
  min-width: 0;
}

.case-row{
  display:flex;
  flex-wrap:nowrap;
  align-items:center;
  padding:12px 0;
  font-size:16px;
  line-height:1.4;
  color:#000;
  width: 100%;
  box-sizing: border-box;
}

.last-row{padding-bottom:0}
.top-align{align-items:flex-start}

.case-label{
  flex:0 0 140px;
  font-weight:500;
  color:#000;
  line-height:1.4;
  text-align:left;
  font-size:16px;
  white-space:nowrap;
  min-width: 0;
}

.case-value{
  flex:1 1 auto;
  font-weight:400;
  word-break:break-word;
  font-size:16px;
  color:#000;
  line-height:1.5;
  min-width: 0;
  overflow-wrap: break-word;
}

.divider-line{border-top:1px solid #D9D9D9;margin:0 0 12px 0}

.photo-gallery{
  display:flex;
  flex-wrap:wrap;
  gap:12px;
  align-items:flex-start;
  width: 100%;
}

.photo-item{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:6px;
  flex-shrink: 0;
}

.photo-box{
  width:64px;
  height:80px;
  border:1px solid #C7CFDA;
  border-radius:4px;
  background-color:#F5F7FA;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#6B6B6B;
  font-size:12px;
  text-align:center;
  overflow:hidden;
  flex-shrink: 0;
}

.photo-box.uploaded{border-color:#0057B8;background-color:#fff}

.photo-image{
  width:100%;
  height:100%;
  object-fit:cover;
  border-radius:3px;
}

.photo-label{
  font-size:12px;
  color:#666;
  text-align:center;
  word-break:break-word;
}

.photo-placeholder-text{
  pointer-events:none;
  user-select:none;
  word-break:break-word;
  text-align: center;
}

.item-list{
  list-style:none;
  padding:0;
  margin:0;
  width: 100%;
}

.item-line{
  font-size:16px;
  line-height:1.5;
  color:#000;
  padding:2px 0;
  word-break:break-word;
}

.finish-row{
  margin-top:48px;
  text-align:center;
  width: 100%;
}

.btn-finish-main{
  width:100%;
  max-width:1000px;
  background-color:#0057B8;
  border:1px solid #0057B8;
  border-radius:6px;
  min-height:45px;
  color:#fff;
  font-size:16px;
  font-weight:600;
  line-height:1.2;
  cursor:pointer;
  transition:filter .2s;
  box-sizing: border-box;
}

.btn-finish-main:hover{filter:brightness(1.08)}

.loading,.error{
  padding:16px 0;
  color:#000;
  word-break:break-word;
}

/* Tablet and small desktop - 1024px breakpoint */
@media (max-width:1024px){
  .case-content{
    max-width:800px;
    padding:20px 16px 80px;
  }
  .page-title{
    font-size:30px;
    margin:60px 0 36px;
  }
  .case-outer-box{
    padding:48px 32px 48px;
  }
  .case-card{
    padding:24px 18px;
  }
  .case-label{
    flex:0 0 120px;
    font-size:15px;
  }
  .case-value{
    font-size:15px;
  }
  .btn-finish-main{
    max-width:800px;
    font-size:15px;
  }
}

/* Mobile landscape and small tablets - 768px breakpoint */
@media (max-width:768px){
  .case-content{
    padding:16px 16px 60px;
  }
  .page-title{
    font-size:28px;
    margin:40px 0 32px;
  }
  .case-outer-box{
    padding:32px 16px 32px;
  }
  .case-card{
    padding:20px 16px;
  }
  .case-row{
    flex-direction:column;
    align-items:flex-start;
    padding:12px 0;
  }
  .case-label{
    flex:0 0 auto;
    font-size:15px;
    margin-bottom:4px;
    white-space:normal;
    width: 100%;
  }
  .case-value{
    font-size:15px;
    width: 100%;
  }
  .photo-gallery{
    gap:8px;
  }
  .photo-box{
    width:60px;
    height:75px;
  }
  .photo-label{
    font-size:11px;
  }
  .finish-row{
    margin-top:32px;
  }
  .btn-finish-main{
    min-height:42px;
    font-size:15px;
  }
}

/* Mobile portrait - 480px breakpoint */
@media (max-width:480px){
  .case-content{
    padding:12px 12px 50px;
  }
  .page-title{
    font-size:24px;
    margin:30px 0 24px;
  }
  .case-outer-box{
    padding:24px 12px 24px;
  }
  .case-card{
    padding:16px 12px;
  }
  .case-row{
    padding:10px 0;
  }
  .case-label{
    font-size:14px;
  }
  .case-value{
    font-size:14px;
  }
  .photo-box{
    width:56px;
    height:70px;
    font-size:11px;
  }
  .photo-label{
    font-size:10px;
  }
  .item-line{
    font-size:14px;
  }
  .finish-row{
    margin-top:28px;
  }
  .btn-finish-main{
    min-height:40px;
    font-size:14px;
  }
}

/* Extra small mobile - 360px breakpoint */
@media (max-width:360px){
  .case-content{
    padding:8px 8px 40px;
  }
  .page-title{
    font-size:22px;
    margin:24px 0 20px;
  }
  .case-outer-box{
    padding:20px 8px 20px;
  }
  .case-card{
    padding:12px 8px;
  }
  .case-label{
    font-size:13px;
  }
  .case-value{
    font-size:13px;
  }
  .photo-box{
    width:52px;
    height:65px;
    font-size:10px;
  }
  .photo-label{
    font-size:9px;
  }
  .item-line{
    font-size:13px;
  }
  .btn-finish-main{
    min-height:38px;
    font-size:13px;
  }
}

.case-image-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 16px;
  margin-bottom: 12px;
}
.case-image {
  width: 64px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #C7CFDA;
  background: #F5F7FA;
}
.image-name {
  font-size: 14px;
  color: #0057B8;
  margin-top: 4px;
  text-align: center;
  word-break: break-word;
}
</style>
