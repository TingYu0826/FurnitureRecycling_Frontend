<!-- src/pages/CaseQueryPage.vue -->
<template>
  <div class="query-page-layout">
    <main class="query-content">
      <h1 class="page-title">案件查詢內容</h1>
      <p class="page-desc">要查詢所申請之大型廢家具案件處理狀態，可以使用關鍵字進行查詢。</p>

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

          <!-- 結果 -->
          <div class="case-card-wrapper" v-if="hasSearchResult">
            <div class="case-card">
              <div class="case-card-head">
                <div class="case-id-row">
                  <span class="case-id-label">案件編號：</span>
                  <span class="case-id-value">{{ caseData.caseId || '—' }}</span>
                </div>
                <div class="status-badge">{{ caseData.statusText || '—' }}</div>
              </div>

              <div class="case-divider-line"></div>

              <div class="case-body">
                <div class="case-info-row top-align">
                  <div class="case-info-label">項目圖片：</div>
                  <div class="case-info-value">
                    <div v-if="caseData.photos.length === 0" class="photo-box">
                      <div class="photo-placeholder-text">範例圖片</div>
                    </div>
                    <div v-else class="photo-gallery">
                      <div v-for="(photo, idx) in caseData.photos" :key="idx" class="photo-item">
                        <div class="photo-box uploaded">
                          <img :src="photo.url" :alt="'照片' + (idx+1)" class="photo-image" @error="handleImageError" />
                        </div>
                        <div class="photo-label">照片 {{ idx+1 }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="case-info-row">
                  <div class="case-info-label">案件申請時間：</div>
                  <div class="case-info-value">{{ caseData.applyTime || '—' }}</div>
                </div>

                <div class="case-info-row">
                  <div class="case-info-label">清運定點：</div>
                  <div class="case-info-value">{{ caseData.location || '—' }}</div>
                </div>

                <div class="case-info-row">
                  <div class="case-info-label">預約清運日期：</div>
                  <div class="case-info-value">{{ caseData.pickupDate || '—' }}</div>
                </div>

                <div class="case-info-row last-row">
                  <div class="case-info-label">清運項目：</div>
                  <div class="case-info-value">
                    <ul class="item-list">
                      <li v-for="(item, idx) in caseData.items" :key="idx" class="item-line">{{ item }}</li>
                    </ul>
                  </div>
                </div>

                <div class="action-row">
                  <button type="button" class="btn-edit" @click="editCase" :disabled="caseData.statusText !== '未審核'">編 輯</button>
                  <button type="button" class="btn-cancel" @click="cancelCase" :disabled="caseData.statusText !== '未審核'">取 消</button>
                </div>
              </div>

              <div class="case-divider-line"></div>

              <!-- 派車進度元件 -->
              <DispatchProgress
                  class="dp-mount"
                  :icon-src="carIcon"
                  :steps="defaultSteps"
                  :completed-steps="caseData.dispatchProgress"
                  v-model:expanded="expanded"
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

// =========================
// 【響應式】查詢關鍵字、狀態、查詢結果
// =========================
const keyword = ref('')
const expanded = ref(false)
const isSearching = ref(false)
const hasSearchResult = ref(false)

// =========================
// 【響應式】案件資料
// =========================
const caseData = reactive({
  caseId: '',
  statusText: '',
  applyTime: '',
  location: '',
  pickupDate: '',
  items: [],
  photos: [],
  dispatchProgress: []
})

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

// =========================
// 【API 串接】建立可搜尋索引
// =========================
async function buildEnrichedIndex(appList){
  const result=[]
  for(const a of appList){
    const id=a.applicationId||a.id
    const draft=readDraft(id)
    let stationLabel=''
    if(draft?.stationLabel) stationLabel=draft.stationLabel
    else if(a.stationId){
      try{const detail=await fetchStationDetail(a.stationId);stationLabel=detail?.data?.name||detail?.data?.label||a.stationId}
      catch{stationLabel=a.stationId}
    }
    const scheduleLabel=draft?.scheduleLabel||a.scheduleLabel||''
    const itemNames=[]
    if(Array.isArray(a.items)&&a.items.length){for(const it of a.items) itemNames.push(it.itemName||it.name||it.furnitureName||'項目')}
    else if(Array.isArray(draft?.items)){for(const it of draft.items) itemNames.push(it.itemName||'項目')}
    const searchable=[id,statusToText(a.status),a.requestedDate||a.requested_date||'',stationLabel||'',scheduleLabel||'',itemNames.join(' ')].join(' ').toLowerCase()
    result.push({raw:a,id,stationLabel,scheduleLabel,itemNames,searchable})
  }
  enrichedIndex=result
}

// =========================
// 【資料轉換】將後端資料轉為畫面顯示格式
// =========================
async function toView(data){
  const id=data.applicationId||data.id||''
  caseData.caseId=id||'—'
  caseData.statusText=statusToText(data.status)

  const created=data.createdAt||data.created_at||data.submitTime||data.applicationTime||''
  if(created){try{const d=new Date(created);caseData.applyTime=d.toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch{caseData.applyTime=String(created).replace('T',' ').slice(0,19)}} else caseData.applyTime='—'

  const reqDate=data.requestedDate||data.requested_date||data.pickupDate||data.date||''
  if(reqDate){try{caseData.pickupDate=new Date(reqDate).toISOString().slice(0,10)}catch{caseData.pickupDate=String(reqDate).slice(0,10)}} else caseData.pickupDate='—'

  const draft=readDraft(id)
  let stationName, stationAddr
  if(data.stationId){
    try{const detail=await fetchStationDetail(data.stationId);stationName=detail?.data?.name||detail?.data?.label||data.stationId;stationAddr=detail?.data?.address||''}
    catch{stationName=data.stationId}
  }else if(draft?.stationId){stationName=draft.stationLabel||draft.stationId;stationAddr=draft.address||''}
  else if(data.station&&typeof data.station==='object'){stationName=data.station.name||data.station.label||'';stationAddr=data.station.address||''}
  else{stationName=data.stationName||data.station_name||data.locationName||'';stationAddr=data.stationAddress||data.station_address||data.address||''}
  caseData.location=stationAddr?`${stationName}（${stationAddr}）`:(stationName||'(資料不完整，請聯絡客服)')

  const items=[]; const photos=[]
  if(Array.isArray(data.items)&&data.items.length){
    for(const it of data.items){
      const name=it.itemName||it.name||it.furnitureName||'項目'
      const qty=it.quantity??it.qty??1
      const unit=name.includes('沙發')?'張':(name.includes('床架')?'個':'件')
      items.push(`${name} x ${qty} ${unit}`)
      if(Array.isArray(it.photos)) photos.push(...it.photos.filter(p=>typeof p==='string').map(url=>({url})))
    }
  }else if(Array.isArray(draft?.items)){
    for(const it of draft.items){
      const name=it.itemName||'項目'
      const qty=it.quantity??1
      const unit=name.includes('沙發')?'張':(name.includes('床架')?'個':'件')
      items.push(`${name} x ${qty} ${unit}`)
      if(Array.isArray(it.photos)) photos.push(...it.photos.filter(p=>typeof p==='string').map(url=>({url})))
    }
  }
  caseData.items=items.length?items:['(項目資料尚未同步，請聯絡客服確認)']
  caseData.photos=photos
  // caseData.dispatchProgress = data.dispatchProgress ?? []
  hasSearchResult.value=true
  expanded.value=false
}

// =========================
// 【API 串接】依 ID 查詢案件
// =========================
async function loadById(id){
  try{const app=await getApplicationById(id); if(!app){hasSearchResult.value=false;return} await toView(app)}
  catch(e){console.error('依 ID 載入失敗:',e);hasSearchResult.value=false}
}

// =========================
// 【生命週期】頁面掛載時自動查詢所有案件
// =========================
onMounted(async ()=>{
  isSearching.value=true
  try{
    const res=await getAllApplications()
    allApps=Array.isArray(res)?res:(res?.data||[])
    allApps.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))
    const lastId=sessionStorage.getItem('lastAppId')
    if(lastId){await loadById(lastId)}
    else if(allApps.length){await toView(allApps[0])}
    else{hasSearchResult.value=false}
    await buildEnrichedIndex(allApps)
  }catch(e){
    console.error('初始載入失敗:',e);hasSearchResult.value=false
  }finally{isSearching.value=false}
})

// =========================
// 【方法/事件處理】執行關鍵字搜尋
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
        allApps=Array.isArray(res)?res:(res?.data||[])
        allApps.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))
      }
      if(allApps.length) await toView(allApps[0]); else hasSearchResult.value=false
      return
    }
    const looksLikeId=/^[0-9a-fA-F-]{20,}$/.test(kwRaw)
    if(looksLikeId){await loadById(kwRaw);return}
    if(!enrichedIndex.length) await buildEnrichedIndex(allApps)
    const hit=enrichedIndex.find(e=>e.searchable.includes(kw))
    if(hit) await toView(hit.raw)
    else{
      const lastId=sessionStorage.getItem('lastAppId')
      const draft=lastId?readDraft(lastId):null
      const draftText=draft?[lastId,draft.stationLabel||'',(draft.items||[]).map(it=>it.itemName||'').join(' ')].join(' ').toLowerCase():''
      if(draft&&draftText.includes(kw)) await loadById(lastId)
      else alert(`查無符合關鍵字「${kwRaw}」的案件`)
    }
  }catch(e){
    console.error('搜尋錯誤:',e);alert('搜尋失敗，請稍後再試')
  }finally{isSearching.value=false}
}

// =========================
// 【方法/事件處理】取消案件
// =========================
async function cancelCase(){
  if(caseData.statusText!=='未審核'){alert('只有「未審核」狀態的案件才能取消');return}
  const ok=confirm(`確定要取消案件 ${caseData.caseId} 嗎？`)
  if(!ok) return
  alert('此為前端示意，請串接取消 API')
}

// =========================
// 【方法/事件處理】編輯案件
// =========================
function editCase(){
  if(caseData.statusText!=='未審核'){alert('只有「未審核」狀態的案件才能編輯');return}
  window.location.href=`/apply?edit=${caseData.caseId}`
}

// =========================
// 【方法/事件處理】圖片載入失敗時顯示預設訊息
// =========================
function handleImageError(e){
  e.target.style.display='none'
  e.target.parentElement.innerHTML='<div class="photo-placeholder-text">圖片載入失敗</div>'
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
}
</style>
