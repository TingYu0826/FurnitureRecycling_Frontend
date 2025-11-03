<template>
  <div class="case-page-layout">
    <main class="case-content">
      <ProcessSteps :activeStep="3" />
      <h1 class="page-title">案件成立</h1>

      <section class="case-outer-box">
        <div class="case-card">
          <div v-if="loading" class="loading">資料載入中…</div>
          <div v-else-if="error" class="error">載入失敗：{{ error }}</div>

          <template v-else>
            <div class="case-row">
              <span class="case-label">案件編號：</span>
              <span class="case-value">{{ view.caseId }}</span>
            </div>

            <div class="divider-line"></div>

            <div class="case-row top-align">
              <span class="case-label">項目圖片：</span>
              <div class="case-value">
                <div v-if="view.photos.length === 0" class="photo-gallery">
                  <div class="photo-item">
                    <div class="photo-box">
                      <div class="photo-placeholder-text">尚無圖片</div>
                    </div>
                  </div>
                </div>
                <div v-else class="photo-gallery">
                  <div v-for="(photoUrl, idx) in view.photos" :key="idx" class="photo-item">
                    <div class="photo-box uploaded">
                      <img :src="photoUrl" :alt="`項目圖片 ${idx + 1}`" class="photo-image" @error="handleImageError" />
                    </div>
                    <div class="photo-label">圖片 {{ idx + 1 }}</div>
                  </div>
                </div>
              </div>
            </div>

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

            <!-- 新增：清運時段 -->
            <div class="case-row">
              <span class="case-label">清運時段：</span>
              <span class="case-value">{{ view.timeSlot }}</span>
            </div>

            <div class="case-row last-row">
              <span class="case-label">清運項目：</span>
              <div class="case-value">
                <ul class="item-list">
                  <li v-for="(item, idx) in view.items" :key="idx" class="item-line">{{ item }}</li>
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
    <FloatingChatbot />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import FloatingChatbot from '../components/common/FloatingChatbot.vue'
import { getApplicationById } from '@/api/applications.js'
import { fetchStationDetail } from '@/api/stations.js'
import { fetchSchedulesByDate } from '@/api/publicLookup.js' // 新增


const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')

const view = reactive({
  caseId: '',
  applyTime: '',
  location: '',
  pickupDate: '',
  timeSlot: '',       // 新增：清運時段
  items: [],
  photos: []
})

async function mapResponseToView(data) {
  console.log('後端回傳的完整資料:', JSON.stringify(data, null, 2))
  view.caseId = data.applicationId || data.id || '(無編號)'

  // 草稿回退
  let draft = null
  try {
    const raw = sessionStorage.getItem(`caseDraft:${view.caseId}`)
    if (raw) draft = JSON.parse(raw)
  } catch {}

  // 申請時間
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

  // 日期
  const reqDate = data.requestedDate || data.requested_date || data.pickupDate || data.date || draft?.requestedDate || ''
  if (reqDate) {
    try { view.pickupDate = new Date(reqDate).toISOString().slice(0, 10) }
    catch { view.pickupDate = reqDate.toString().slice(0, 10) }
  } else {
    view.pickupDate = '(無資料)'
  }

  // 定點
  let stationName = ''
  let stationAddr = ''
  const effStationId = (data.stationId ?? draft?.stationId ?? null)
  if (effStationId !== null && effStationId !== '') {
    try {
      const stationDetail = await fetchStationDetail(effStationId)
      if (stationDetail && stationDetail.data) {
        stationName = stationDetail.data.name || stationDetail.data.stationName || stationDetail.data.label || effStationId
        stationAddr = stationDetail.data.address || draft?.address || ''
      } else {
        stationName = draft?.stationLabel || effStationId
        stationAddr = draft?.address || ''
      }
    } catch {
      stationName = draft?.stationLabel || effStationId
      stationAddr = draft?.address || ''
    }
  } else {
    if (data.station && typeof data.station === 'object') {
      stationName = data.station.name || data.station.stationName || data.station.label || ''
      stationAddr = data.station.address || ''
    } else {
      stationName = data.stationName || data.station_name || data.locationName || draft?.stationLabel || ''
      stationAddr = data.stationAddress || data.station_address || data.address || draft?.address || ''
    }
  }
  view.location = stationAddr ? `${stationName}（${stationAddr}）` : (stationName || '(資料不完整，請聯絡客服)')

  // 清運時段解析：後端→API查詢→草稿
  const effScheduleId = data.scheduleId || data.schedule_id || draft?.scheduleId || ''
  const backendSlot =
      data.scheduleLabel || data.scheduleTime || data.timeSlot || data.slotLabel || data.pickupTime || ''
  if (backendSlot) {
    view.timeSlot = backendSlot
  } else if (effScheduleId && view.pickupDate && view.pickupDate !== '(無資料)') {
    try {
      const res = await fetchSchedulesByDate(view.pickupDate)
      const arr = res?.data || []
      const found = arr.find(s => s.value === effScheduleId)
      view.timeSlot = found?.label || (draft?.scheduleLabel || '(未提供)')
    } catch {
      view.timeSlot = draft?.scheduleLabel || '(未提供)'
    }
  } else {
    view.timeSlot = draft?.scheduleLabel || '(未提供)'
  }

  // 項目與照片
  const effItems = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : (Array.isArray(draft?.items) && draft.items.length > 0 ? draft.items : null)

  if (effItems) {
    view.items = effItems.map(it => {
      const name = it.itemName || it.name || it.furnitureName || '項目'
      const qty = it.quantity ?? it.qty ?? 1
      const unit = name.includes('沙發') ? '張' : (name.includes('床架') ? '個' : '件')
      return `${name} x ${qty} ${unit}`
    })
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

onMounted(async () => {
  const id = route.params.id
  if (!id) {
    error.value = '網址缺少案件編號'
    loading.value = false
    return
  }

  try {
    console.log('正在載入案件編號:', id)
    const data = await getApplicationById(id)
    console.log('後端回傳資料:', data)
    if (!data) throw new Error('後端未回傳資料')
    await mapResponseToView(data)
  } catch (e) {
    console.error('載入案件失敗:', e)
    error.value = e.message || '載入案件資料失敗'
  } finally {
    loading.value = false
  }
})

function goHome() { router.push({ path: '/' }) }
function handleImageError(event) {
  event.target.style.display = 'none'
  event.target.parentElement.innerHTML = '<div class="photo-placeholder-text">圖片載入失敗</div>'
}
</script>

<style scoped>
/* 與你現有樣式一致，略 */
.case-page-layout{background:#ffffff;font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#1a1a1a;line-height:1.5}
.case-content{max-width:900px;width:100%;margin:0 auto;padding:20px 20px 80px}
.page-title{text-align:center;font-size:32px;font-weight:700;color:#000;line-height:1.3;margin:80px 0 40px;letter-spacing:.1em}
.case-outer-box{background-color:#DCEDFF;border-radius:8px;padding:60px 64px 60px}
.case-card{background-color:#fff;border-radius:8px;padding:24px 20px;border:1px solid #D8E6FF}
.case-row{display:flex;flex-wrap:nowrap;align-items:center;padding:12px 0;font-size:16px;line-height:1.4;color:#000}
.last-row{padding-bottom:0}
.top-align{align-items:flex-start}
.case-label{flex:0 0 140px;font-weight:500;color:#000;line-height:1.4;text-align:left;font-size:16px;white-space:nowrap}
.case-value{flex:1 1 auto;font-weight:400;word-break:break-word;font-size:16px;color:#000;line-height:1.5}
.divider-line{border-top:1px solid #D9D9D9;margin:0 0 12px 0}
.photo-gallery{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}
.photo-item{display:flex;flex-direction:column;align-items:center;gap:6px}
.photo-box{width:64px;height:80px;border:1px solid #C7CFDA;border-radius:4px;background-color:#F5F7FA;display:flex;align-items:center;justify-content:center;color:#6B6B6B;font-size:12px;text-align:center;overflow:hidden}
.photo-box.uploaded{border-color:#0057B8;background-color:#fff}
.photo-image{width:100%;height:100%;object-fit:cover;border-radius:3px}
.photo-label{font-size:12px;color:#666;text-align:center}
.photo-placeholder-text{pointer-events:none;user-select:none}
.item-list{list-style:none;padding:0;margin:0}
.item-line{font-size:16px;line-height:1.5;color:#000;padding:2px 0}
.finish-row{margin-top:48px;text-align:center}
.btn-finish-main{width:100%;max-width:1000px;background-color:#0057B8;border:1px solid #0057B8;border-radius:6px;min-height:45px;color:#fff;font-size:16px;font-weight:600;line-height:1.2;cursor:pointer;transition:filter .2s}
.btn-finish-main:hover{filter:brightness(1.08)}
.loading,.error{padding:16px 0;color:#000}
@media (max-width:768px){
  .case-content{padding:16px 16px 60px}
  .page-title{font-size:28px;margin:40px 0 32px}
  .case-outer-box{padding:32px 16px 32px}
  .case-card{padding:20px 16px}
  .case-row{flex-direction:column;align-items:flex-start;padding:12px 0}
  .case-label{flex:0 0 auto;font-size:15px;margin-bottom:4px}
  .case-value{font-size:15px}
}
@media (max-width:480px){
  .page-title{font-size:24px;margin:30px 0 24px}
}
</style>
