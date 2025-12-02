<!-- src/pages/CaseQueryPage.vue -->
<template>
  <div class="query-page-layout">
    <main class="query-content">
      <h1 class="page-title">案件查詢內容</h1>
      <p class="page-desc">要查詢所申請之大型廢家具案件處理狀態，可使用關鍵字進行查詢。</p>

      <section class="query-outer-box">
        <div class="search-block">
          <!-- 搜尋 -->
          <div class="search-card">
            <div class="search-header-row">
              <img :src="searchIcon" alt="" class="search-icon" />
              <span class="search-title">關鍵字搜尋</span>
            </div>

            <div class="search-input-row">
              <input
                  class="search-input"
                  type="text"
                  placeholder="請輸入關鍵字（案件編號、日期、狀態、定點、項目）"
                  v-model="keyword"
                  @keyup.enter="doSearch"
              />
              <button class="btn-search" type="button" @click="doSearch" :disabled="isSearching">
                <span v-if="isSearching" class="search-spinner">⟳</span>
                {{ isSearching ? '搜尋中...' : '搜 尋' }}
              </button>
            </div>
          </div>

          <!-- 結果（多卡堆疊） -->
          <div class="case-card-wrapper" v-if="displayed.length">
            <div class="case-card" v-for="c in displayed" :key="c.caseId">
              <div class="case-card-head">
                <div class="case-id-row">
                  <span class="case-id-label">案件編號：</span>
                  <span class="case-id-value">{{ c.caseId || '—' }}</span>
                </div>
                <div class="status-badge">{{ c.statusText || '—' }}</div>
              </div>

              <div class="case-divider-line"></div>

              <div class="case-body">
                <div class="case-info-row">
                  <div class="case-info-label">案件申請時間：</div>
                  <div class="case-info-value">{{ c.applyTime || '—' }}</div>
                </div>

                <div class="case-info-row">
                  <div class="case-info-label">清運定點：</div>
                  <div class="case-info-value">{{ c.location || '—' }}</div>
                </div>

                <div class="case-info-row">
                  <div class="case-info-label">預約清運日期：</div>
                  <div class="case-info-value">{{ c.pickupDate || '—' }}</div>
                </div>

                <div class="case-info-row last-row">
                  <div class="case-info-label">清運項目及圖片：</div>
                  <div class="case-info-value">
                    <template v-if="c.items && c.items.length">
                      <ul class="item-list">
                        <li v-for="(item, iidx) in c.items" :key="iidx" class="item-line">
                          {{ item.itemName }} x {{ item.quantity }}
                          <div v-if="(item.images || []).length > 0" class="photo-gallery" style="margin-top:8px">
                            <div v-for="image in item.images" :key="image.imageId || image.imageUrl" class="case-image-block">
                              <img :src="image.imageUrl" class="case-image" :alt="image.imageName || '案件圖片'" />
                              <div class="image-name">
                                {{ image.imageName || "未提供名稱" }}
                              </div>
                            </div>
                          </div>
                        </li>
                      </ul>
                    </template>
                    <template v-else>
                      <button class="btn-load-items" type="button" :disabled="c._loadingItems" @click="loadItemsForCard(c)">
                        {{ c._loadingItems ? '載入中…' : '顯示清運項目' }}
                      </button>
                    </template>
                  </div>
                </div>

                <div class="action-row">
                  <button type="button" class="btn-edit" @click="editCase(c)" :disabled="c.statusText !== '未審核'">編 輯</button>
                  <button type="button" class="btn-cancel" @click="cancelCase(c)" :disabled="c.statusText !== '未審核'">取 消</button>
                </div>
              </div>

              <div class="case-divider-line"></div>

              <!-- 派車進度元件 -->
              <DispatchProgress
                  class="dp-mount"
                  :icon-src="carIcon"
                  :steps="defaultSteps"
                  :completed-steps="c.dispatchProgress"
                  v-model:expanded="c.expanded"
              />
            </div>
          </div>

          <div v-else class="case-card-wrapper">
            <div class="case-card">
              <div class="case-body">目前查無任何申請資料。</div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <ScrollTopButton />
  </div>
</template>

<script setup>
// =========================
// 【響應式】Vue 3 Composition API 狀態
// =========================
import { ref, reactive, onMounted } from 'vue'
// =========================
// 【靜態資源】圖片
// =========================
import searchIcon from '../assets/querypage/search.png'
import carIcon from '../assets/querypage/car.png'
// =========================
// 【共用元件】
// =========================
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'
import DispatchProgress from '@/components/common/DispatchProgress.vue'
// =========================
// 【API 匯入】案件查詢、站點查詢
// =========================
import { getApplicationById, getAllApplications } from '@/api/applications.js'
import { fetchStationDetail } from '@/api/stations.js'
import { supabase } from '@/api/supabaseClient.js'
import { authState } from '@/stores/loginState.js'
import http from '@/api/http.js'
import { useRouter } from 'vue-router'

// =========================
// 【響應式】查詢關鍵字、狀態、查詢結果
// =========================
const keyword = ref('')
const isSearching = ref(false)
const displayed = ref([])

// =========================
// 【響應式】派車進度步驟
// =========================
const defaultSteps = ['受理通知', '出發', '進行中', '抵達處理']
let allApps = []
let enrichedIndex = []

// =========================
// 【純 JS 工具】狀態轉換
// =========================
function statusToText(s){return s==='SUBMITTED'?'未審核':s==='SCHEDULED'?'已排程':s==='IN_PROGRESS'?'處理中':s==='COMPLETED'?'已完成':s==='CANCELLED'?'已取消':(s||'—')}
function readDraft(id){try{return JSON.parse(sessionStorage.getItem(`caseDraft:${id}`)||'null')}catch{return null}}

// 取得目前使用者 ID：優先 store，再看 localStorage
function getCurrentUserId(){
  if (authState?.userId) return authState.userId
  try{
    const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
    if(raw){ const u = JSON.parse(raw); return u?.userId || u?.id || null }
  }catch{}
  return null
}

// 將相對路徑或舊的 Storage key 轉為可公開瀏覽的 URL（避免登出後圖片消失）
function toPublicUrl(v){
  if(!v || typeof v !== 'string') return null
  const s = v.trim()
  if(/^https?:\/\//i.test(s)) return s
  // 優先走 Supabase bucket（若專案使用它）
  try{
    const key = s.replace(/^recycle-uploads\//,'').replace(/^\/+/, '')
    const { data } = supabase.storage.from('recycle-uploads').getPublicUrl(key)
    if(data?.publicUrl) return data.publicUrl
  }catch{}
  // 退而求其次：使用環境變數 CDN prefix
  try{
    const cdn = (import.meta.env.VITE_CDN_BASE || '').toString()
    if(cdn){ return cdn.replace(/\/$/,'') + '/' + s.replace(/^\/+/, '') }
  }catch{}
  // 最後返回原字串（可能仍可用）
  return s
}

// 安全將資料轉為陣列：支援字串(JSON/逗號分隔)或單一值
function ensureArray(val){
  if(Array.isArray(val)) return val
  if(val == null) return []
  if(typeof val === 'string'){
    const s = val.trim()
    if(!s) return []
    // 嘗試 JSON.parse
    if((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('{') && s.endsWith('}'))){
      try{ const parsed = JSON.parse(s); return Array.isArray(parsed)?parsed:[] }catch{ return [] }
    }
    // 逗號分隔
    return s.split(',').map(t=>t.trim()).filter(Boolean)
  }
  // 其他型態（例如單一物件）
  return [val]
}

// =========================
// 【API 串接】建立可搜尋索引
// =========================
async function buildEnrichedIndex(appList){
  const result=[]
  for(const a of appList){
    const id=a.applicationId||a.id
    const draft=readDraft(id)
    let stationLabel=''
    // 先用回傳欄位，避免 N+1
    if (a.stationName) stationLabel = a.stationName
    if (!stationLabel && a.station) stationLabel = a.station.name || a.station.label || ''
    if (!stationLabel && draft?.stationLabel) stationLabel = draft.stationLabel
    if (!stationLabel && a.stationId){
      try{const detail=await fetchStationDetail(a.stationId);stationLabel=detail?.data?.name||detail?.data?.label||a.stationId}
      catch{stationLabel=a.stationId}
    }
    const scheduleLabel=draft?.scheduleLabel||a.scheduleLabel||''
    const itemNames=[]
    const rawItems = Array.isArray(a.items) ? a.items : []
    if(rawItems.length){for(const it of rawItems) itemNames.push(it.itemName||it.name||it.furnitureName||'項目')}
    else if(Array.isArray(draft?.items)){for(const it of draft.items) itemNames.push(it.itemName||'項目')}
    const searchable=[id,statusToText(a.status),a.requestedDate||a.requested_date||'',stationLabel||'',scheduleLabel||'',itemNames.join(' ')].join(' ').toLowerCase()
    result.push({raw:a,id,stationLabel,scheduleLabel,itemNames,searchable})
  }
  enrichedIndex=result
}

// 單筆資料轉為卡片顯示用物件
async function toViewItem(data){
  const id=data.applicationId||data.id||''
  // 不預先補抓 items，改為懶載入
  const item={
    caseId: id||'—',
    statusText: statusToText(data.status),
    applyTime: '—',
    createdAtTs: 0,
    location: '',
    pickupDate: '—',
    items: [],
    dispatchProgress: [],
    expanded: false,
    _hasItems: Array.isArray(data.items) && data.items.length>0,
    _loadingItems: false,
  }
  const created=data.createdAt||data.created_at||data.submitTime||data.applicationTime||''
  if(created){
    try{ const d=new Date(created); item.applyTime=d.toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}); item.createdAtTs=d.getTime() }
    catch{ item.applyTime=String(created).replace('T',' ').slice(0,19); try{ item.createdAtTs=Date.parse(created)||0 }catch{} }
  }

  const reqDate=data.requestedDate||data.requested_date||data.pickupDate||data.date||''
  if(reqDate){try{item.pickupDate=new Date(reqDate).toISOString().slice(0,10)}catch{item.pickupDate=String(reqDate).slice(0,10)}}

  // 站點顯示：優先使用 DTO 直接提供的 stationAddress / stationName，避免 N+1
  let stationName = data.stationName || data.station_name || (data.station && (data.station.name||data.station.label||data.station.stationName||data.station.title)) || data.stationLabel || ''
  let stationAddr = data.stationAddress || (data.station && (data.station.address||data.station.addr||data.station.location||data.station.addressText)) || data.stationAddr || ''
  const draft=readDraft(id)
  if(!stationName && draft?.stationLabel) stationName = draft.stationLabel
  if(!stationAddr && draft?.address) stationAddr = draft.address
  // 若名稱或地址缺任一且有 stationId，補抓一次明細
  if((!stationName || !stationAddr) && data.stationId){
    try{
      const detail=await fetchStationDetail(data.stationId)
      const d = detail?.data || {}
      stationName = stationName || d.name || d.label || d.stationName || d.title || ''
      stationAddr = stationAddr || d.address || d.addr || d.location || d.addressText || ''
    }catch{}
  }
  // 組合顯示字串：優先「名稱（地址）」；其次僅名稱；再者僅地址；最後 stationId 或提示
  if(stationName && stationAddr) item.location = `${stationName}（${stationAddr}）`
  else if(stationName) item.location = stationName
  else if(stationAddr) item.location = stationAddr
  else item.location = data.stationId || '(資料不完整，請聯絡客服)'

  // 物品與照片（如果列表已帶 items 則即時轉換；否則保留懶載入）
  const rawItems = Array.isArray(data.items) ? data.items : (Array.isArray(readDraft(id)?.items) ? readDraft(id).items : [])
  if(rawItems.length){
    item.items = rawItems.map(it => ({
      itemName: it.itemName || it.name || it.furnitureName || '項目',
      quantity: it.quantity ?? it.qty ?? 1,
      images: Array.isArray(it.images) ? it.images : []
    }))
    item._hasItems = true
  }
  return item
}

async function loadItemsForCard(c){
  if(c._loadingItems) return
  c._loadingItems = true
  try{
    const items = await fetchItemsForApplication(c.caseId)
    const { lines, photos } = toItemStringsAndPhotos(items)
    c.items = lines
    if(photos.length) c.photos = photos
    c._hasItems = items.length>0
  }catch(e){
    console.warn('loadItemsForCard failed', e)
    alert('載入清運項目失敗，請稍後重試')
  }finally{
    c._loadingItems = false
  }
}

// =========================
// 【生命週期】頁面掛載時自動查詢所有案件（僅顯示目前登入者）
// =========================
onMounted(async ()=>{
  isSearching.value=true
  try{
    const res=await getAllApplications()
    let all = Array.isArray(res)?res:(res?.data||[])
    // 僅顯示目前使用者的案件
    const uid = getCurrentUserId()
    if(uid){ all = all.filter(a => (a.userId||a.user_id||a.ownerId) === uid) } else { all = [] }
    // 依建立時間排序
    all.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))
    allApps = all
    const viewList=[]
    for(const a of allApps){ viewList.push(await toViewItem(a)) }
    displayed.value=viewList
    await buildEnrichedIndex(allApps)
  }catch(e){
    console.error('初始載入失敗:',e)
    displayed.value=[]
  }finally{isSearching.value=false}
})

// =========================
// 【方法/事件處理】執行關鍵字搜尋（僅在我的案件中搜尋）
// =========================
async function doSearch(){
  if(isSearching.value) return
  isSearching.value=true
  try{
    const kwRaw=keyword.value.trim()
    const kw=kwRaw.toLowerCase()
    if(!kw){
      if(!allApps.length){
        const res=await getAllApplications()
        let all = Array.isArray(res)?res:(res?.data||[])
        const uid = getCurrentUserId()
        if(uid){ all = all.filter(a => (a.userId||a.user_id||a.ownerId) === uid) } else { all = [] }
        all.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))
        allApps = all
      }
      const viewList=[]
      for(const a of allApps){ viewList.push(await toViewItem(a)) }
      displayed.value=viewList
      return
    }
    const looksLikeId=/^[0-9a-fA-F-]{20,}$/.test(kwRaw)
    if(looksLikeId){
      try{
        const app=await getApplicationById(kwRaw)
        // 僅允許顯示自己的案件
        const uid = getCurrentUserId()
        if(uid && (app?.userId||app?.user_id||app?.ownerId) !== uid){ displayed.value=[]; return }
        const item=await toViewItem(app)
        displayed.value=[item]
      }catch{displayed.value=[]}
      return
    }
    if(!enrichedIndex.length) await buildEnrichedIndex(allApps)
    const hits=enrichedIndex.filter(e=>e.searchable.includes(kw)).map(e=>e.raw)
    if(hits.length){
      const viewList=[]
      for(const a of hits){ viewList.push(await toViewItem(a)) }
      // 確保排序：新到舊
      viewList.sort((x,y)=> (y.createdAtTs||0) - (x.createdAtTs||0))
      displayed.value=viewList
    }else{
      alert(`查無符合關鍵字「${kwRaw}」的案件`)
      displayed.value=[]
    }
  }catch(e){
    console.error('搜尋錯誤:',e);alert('搜尋失敗，請稍後再試')
  }finally{isSearching.value=false}
}

async function cancelCase(c){
  if(c.statusText!=='未審核'){alert('只有「未審核」狀態的案件才能取消');return}
  const ok=confirm(`確定要取消案件 ${c.caseId} 嗎？`)
  if(!ok) return
  alert('此為前端示意，請串接取消 API')
}

const router = useRouter()

function editCase(c){
  if(c.statusText!=='未審核'){alert('只有「未審核」狀態的案件才能編輯');return}
  // 使用 router push，避免在子目錄部署下路徑錯誤
  router.push({ name: 'apply', query: { edit: c.caseId } })
}

function handleImageError(e){
  e.target.style.display='none'
  e.target.parentElement.innerHTML='<div class="photo-placeholder-text">圖片載入失敗</div>'
}

async function fetchItemsForApplication(appId){
  // 先嘗試 ApplicationItemController: /api/application-items/application/{applicationId}
  try{
    const res = await http.get(`/api/application-items/application/${encodeURIComponent(appId)}`)
    return Array.isArray(res?.data) ? res.data : []
  }catch(e){
    // 退而求其次：用現有 applications endpoint
    try{
      const items = await getApplicationItems(appId)
      return Array.isArray(items) ? items : []
    }catch{return []}
  }
}

function toItemStringsAndPhotos(items){
  const lines=[]; const photos=[]
  for(const it of items){
    const name=it.itemName||it.name||it.furnitureName||'項目'
    const qty=it.quantity??it.qty??1
    const unit=name.includes('沙發')?'張':(name.includes('床架')?'個':'件')
    lines.push(`${name} x ${qty} ${unit}`)
    const rawPhotos = ensureArray(it.photos ?? it.photoUrls ?? it.photosUrls ?? it.imageUrls ?? it.images)
    for(const p of rawPhotos){
      let urlStr = null
      if(typeof p === 'string') urlStr = p
      else if(p && typeof p.url === 'string') urlStr = p.url
      else if(p && typeof p.publicUrl === 'string') urlStr = p.publicUrl
      const finalUrl = toPublicUrl(urlStr)
      if(finalUrl) photos.push({ url: finalUrl })
    }
  }
  return { lines, photos }
}
</script>

<style scoped>
/* 基礎守門員 */
*,
*::before,
*::after{box-sizing:border-box}
img{max-width:100%;height:auto;display:block}

/* ===== Desktop ≥1024 (預設) ===== */
.query-page-layout{background:#fff;font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#1a1a1a;line-height:1.5}
.query-content{max-width:900px;width:100%;margin:0 auto;padding:20px 20px 80px}
.page-title{text-align:center;font-size:32px;font-weight:700;color:#000;line-height:1.3;margin:0 0 16px;letter-spacing:.1em}
.page-desc{text-align:center;font-size:15px;color:#000;line-height:1.5;margin-bottom:32px}
.query-outer-box{background-color:#D0E7FF;border-radius:8px;padding:20px 30px 30px 30px}
.search-block{display:flex;flex-direction:column;gap:24px}
.search-card{background-color:transparent;border:none;border-radius:8px;padding:20px 20px 20px 8px;max-width:100%;box-shadow:none}
.search-header-row{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;color:#0057B8;margin-bottom:12px;justify-content:flex-start}
.search-icon{width:60px;height:60px;object-fit:contain}
.search-title{font-size:24px;font-weight:700;color:#0057B8}
.search-input-row{display:flex;gap:22px;align-items:stretch;justify-content:flex-start}
.search-input{flex:1;max-width:400px;border:1px solid #000;border-radius:4px;padding:6px 8px;font-size:16px;line-height:1.4;color:#000;margin:0;min-width:0}
.btn-search{flex-shrink:0;width:140px;background-color:#0057B8;border:1px solid #0057B8;border-radius:4px;font-size:16px;font-weight:500;color:#fff;line-height:1.2;cursor:pointer;transition:all .2s ease;display:flex;align-items:center;justify-content:center;gap:6px;padding:12px 16px;box-shadow:0 2px 4px rgba(0,87,184,.2)}
.btn-search:hover:not(:disabled){background-color:#004494;border-color:#004494;box-shadow:0 4px 8px rgba(0,87,184,.3);transform:translateY(-1px)}
.btn-search:active:not(:disabled){transform:translateY(0);box-shadow:0 2px 4px rgba(0,87,184,.2)}
.btn-search:disabled{background-color:#B0BEC5;border-color:#B0BEC5;color:#fff;cursor:not-allowed;box-shadow:none;transform:none}
.search-spinner{display:inline-block;animation:spin 1s linear infinite}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}

.case-card-wrapper{background-color:transparent}
.case-card{background-color:#fff;border-radius:8px;padding:0;max-width:100%}
/* 卡片之間留白（避免相黏） */
.case-card + .case-card{ margin-top:16px; }

.case-card-head{display:flex;flex-wrap:nowrap;align-items:flex-start;justify-content:space-between;padding:16px;font-size:15px;line-height:1.4;color:#000;max-width:100%;overflow:hidden}
.case-id-row{display:flex;flex-wrap:wrap;gap:4px;min-width:0}
.case-id-label{font-weight:500;color:#000}
.case-id-value{font-weight:400;color:#000;word-break:break-all;overflow-wrap:anywhere}
.status-badge{border:1px solid #0057B8;color:#0057B8;background-color:#fff;border-radius:2px;font-size:14px;font-weight:500;line-height:1.2;padding:6px 12px;white-space:nowrap;flex-shrink:0}
.case-divider-line{border-top:1px solid #D9D9D9;margin:0}
.case-body{padding:16px;font-size:15px;line-height:1.4;color:#000}

.case-info-row{display:flex;flex-wrap:nowrap;align-items:flex-start;padding:12px 0;font-size:15px;line-height:1.4;color:#000}
.last-row{padding-bottom:0}
.top-align{align-items:flex-start}
.case-info-label{flex:0 0 140px;font-weight:500;color:#000;line-height:1.4;text-align:left;font-size:15px;white-space:nowrap}
.case-info-value{flex:1 1 auto;font-weight:400;color:#000;word-break:break-word;font-size:15px;line-height:1.5;min-width:0}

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

.dp-mount{margin-top:0}

/* 讓子元件在窄螢幕可換行（scoped 必須用 :deep） */
:deep(.dispatch-steps){flex-wrap:wrap}
:deep(.dispatch-step){min-width:60px}

/* ===== Tablet 768–1023 ===== */
@media (max-width:1023px){
  .query-content{padding:24px 20px 64px}
  .query-outer-box{padding:25px 25px 25px 25px}
  .search-card{max-width:100%}
  .status-badge{align-self:flex-start}
  .case-info-label{flex:0 0 132px}
}

/* ===== Mobile ≤767 ===== */
@media (max-width:767px){
  .query-content{padding:16px 12px 56px}
  .page-title{font-size:24px;margin:0 0 12px}
  .page-desc{font-size:14px;margin-bottom:20px}
  .query-outer-box{padding:30px 30px 30px 30px}

  .search-input-row{flex-direction:column;gap:8px}
  .btn-search{width:100%}

  .case-card-head{flex-direction:column;gap:8px;align-items:flex-start}
  .case-id-value{word-break:break-all;overflow-wrap:anywhere}
  .status-badge{align-self:flex-start}

  .case-info-row{flex-direction:column;align-items:flex-start}
  .case-info-label{flex:0 0 auto;font-size:14px;margin-bottom:4px}
  .case-info-value{font-size:14px}

  .photo-gallery{overflow-x:auto}

  /* 手機上也保留卡片間距 */
  .case-card + .case-card{ margin-top:12px; }
}

.btn-load-items{background:#0057B8;color:#fff;border:1px solid #0057B8;border-radius:4px;padding:8px 12px;cursor:pointer}
.btn-load-items:disabled{background:#B0BEC5;border-color:#B0BEC5;cursor:not-allowed}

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
