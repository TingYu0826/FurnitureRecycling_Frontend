<template>
  <section class="ai-consult-layout">
    <h1 class="page-title">AI檢測可回收家具類型</h1>

    <div class="outer-box">
      <div class="inner-card">
        <p class="intro-text">上傳一張家具照片，AI 會協助初步判斷是否屬於可回收的大型家具（結果僅供參考，請以實際申請流程與市府標準為準）。</p>

        <!-- 支援家具類型與參考尺寸 -->
        <section class="supported-types-box" v-if="groupedFurnitureTypes.length">
          <h2 class="sub-title">目前支援判斷的家具類型與參考尺寸</h2>
          <!-- 醒目提示 -->
          <div class="critical-tip">
            <strong>務必留意：</strong>家具大小須符合參考尺寸（若不符合大型家具清運標準，市府一律不受理）。
          </div>
          <p class="sub-desc">以下為系統目前清運類型資料（尺寸為約略值）。請確保您上傳的家具照片：
            <br>1. 照片可清楚辨識家具全貌與形狀。
            <br>2. 一張照片僅一件主要家具。
          </p>
          <div class="type-groups">
            <div class="type-group" v-for="t in groupedFurnitureTypes" :key="t.type">
              <h3 class="type-name">{{ t.type }}</h3>
              <ul class="item-size-list">
                <li v-for="it in t.items" :key="it.itemId" class="size-item">
                  <span class="item-label">{{ it.itemName }}</span>
                  <span class="item-dim">{{ it.sizeText }}</span>
                </li>
              </ul>
            </div>
          </div>
          <p class="size-note">※ 尺寸資訊僅供參考，實際審核以市府標準為準。若您的家具尺寸明顯超出上述範圍，建議先洽市府相關單位確認。</p>
          <div class="divider"></div>
        </section>

        <!-- 上傳區 -->
        <div class="upload-block" :class="{ 'has-error': !!errorMsg }">
          <label class="form-label" for="furniturePhoto">家具照片 <span class="required-mark">（必填）</span></label>
          <div class="upload-row">
            <input id="furniturePhoto" type="file" accept="image/*" @change="onFileChange" class="file-input" />
            <button type="button" class="btn-clear" v-if="imagePreviewUrl && !loading" @click="clearImage">清除照片</button>
          </div>
          <p class="hint-text">建議清楚、光線充足、完整呈現家具本體；檔案大小 ≤ 8MB。</p>
          <p v-if="fileInfo" class="file-info">{{ fileInfo }}</p>
          <p v-if="errorMsg" class="field-error" role="alert">{{ errorMsg }}</p>
        </div>

        <!-- 預覽 -->
        <div v-if="imagePreviewUrl" class="preview-box">
          <p class="preview-label">預覽：</p>
          <img :src="imagePreviewUrl" alt="家具照片預覽" class="preview-image" />
        </div>

        <!-- 動作按鈕 -->
        <div class="action-row">
          <button
              type="button"
              class="primary-solid-btn"
              :disabled="!imageFile || loading"
              @click="askAI"
          >
            {{ loading ? 'AI 判斷中...' : '送出給 AI 判斷' }}
          </button>
          <RouterLink to="/apply" class="primary-outline-btn">前往清運申請</RouterLink>
        </div>

        <!-- AI 回覆結果 -->
        <div v-if="aiAnswer" class="result-box">
          <h2 class="result-title">AI 回覆結果</h2>
          <p class="result-text" v-html="formattedAnswer"></p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import * as publicLookup from '@/api/publicLookup.js'

const imageFile = ref(null)
const imagePreviewUrl = ref(null)
const loading = ref(false)
const aiAnswer = ref(null)
const errorMsg = ref(null)
const fileInfo = ref('')
const furnitureRaw = ref([])

function clearImage(){
  if(imagePreviewUrl.value){
    try{ URL.revokeObjectURL(imagePreviewUrl.value) }catch{}
  }
  imageFile.value = null
  imagePreviewUrl.value = null
  aiAnswer.value = null
  errorMsg.value = null
  fileInfo.value = ''
}

function onFileChange(e){
  const input = e.target
  if(!input.files || !input.files[0]) return
  const file = input.files[0]
  // 基本檢查：檔案類型與大小
  if(!/^image\//.test(file.type)){
    errorMsg.value = '僅接受圖片檔案'
    clearImage(); return
  }
  const maxBytes = 8 * 1024 * 1024 // 8MB
  if(file.size > maxBytes){
    errorMsg.value = '檔案過大（需 ≤ 8MB）'
    clearImage(); return
  }
  // 釋放舊 URL
  if(imagePreviewUrl.value){
    try{ URL.revokeObjectURL(imagePreviewUrl.value) }catch{}
  }
  imageFile.value = file
  aiAnswer.value = null
  errorMsg.value = null
  imagePreviewUrl.value = URL.createObjectURL(file)
  fileInfo.value = `${file.name}（${(file.size/1024/1024).toFixed(2)} MB）`
}

function fileToBase64(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      try {
        const base64 = String(result).split(',')[1]
        resolve(base64)
      } catch(err){ reject(err) }
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function askAI(){
  if(!imageFile.value) return
  loading.value = true
  aiAnswer.value = null
  errorMsg.value = null
  try {
    const base64 = await fileToBase64(imageFile.value)
    const apiBase = import.meta.env.VITE_API_BASE || ''
    const endpoint = apiBase.replace(/\/$/, '') + '/api/ai/furniture-consult'
    const res = await fetch(endpoint, {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ imageBase64: base64 })
    })
    if(!res.ok){ throw new Error('AI 諮詢服務暫時無法使用') }
    const data = await res.json().catch(()=>({}))
    aiAnswer.value = data.answer || '（未取得有效回覆）'
  } catch(err){
    console.error(err)
    errorMsg.value = err?.message || '發生不明錯誤'
  } finally { loading.value = false }
}

const formattedAnswer = computed(() => {
  if(!aiAnswer.value) return ''
  // 將可能的換行標記為 <br>
  return aiAnswer.value
    .replace(/\n/g,'<br>')
    .replace(/(可回收|不可回收)/g,'<strong>$1</strong>')
})

function formatDimension(val){
  if(val === null || val === undefined) return '—'
  const n = Number(val)
  if(Number.isNaN(n)) return '—'
  return (Math.round(n * 100) / 100).toString()
}

const groupedFurnitureTypes = computed(() => {
  const map = {}
  for(const f of furnitureRaw.value){
    if(!map[f.type]) map[f.type] = []
    map[f.type].push({
      itemId: f.itemId,
      itemName: f.itemName,
      sizeText: `約 ${formatDimension(f.lengthM)}m × ${formatDimension(f.widthM)}m × ${formatDimension(f.heightM)}m`
    })
  }
  return Object.entries(map).map(([type, items]) => ({ type, items }))
})

onMounted(async () => {
  try {
    const res = await publicLookup.fetchFurnitureItems()
    furnitureRaw.value = res.data || []
  } catch(e){ console.warn('[AIConsult] fetchFurnitureItems failed', e) }
})

onBeforeUnmount(()=>{ if(imagePreviewUrl.value){ try{ URL.revokeObjectURL(imagePreviewUrl.value) }catch{} } })
</script>

<style scoped>
/* ======= 桌機版（>1024px）基礎樣式 ======= */

/* 版面框架 */
.ai-consult-layout{
  background:#fff;
  font-family:"Noto Sans TC",system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif;
  color:#1a1a1a;
  max-width:100%;
  /* 上方空間縮小：原本 100 / 60 → 48 / 40 */
  padding:48px 20px 40px;
  box-sizing:border-box;
}
.page-title{
  text-align:center;
  font-size:32px;
  font-weight:700;
  color:#000;
  /* 標題底下間距 40px → 20px */
  margin:0 0 20px;
  letter-spacing:.05em;
}
.outer-box{
  background:#DCEDFF;
  border:1px solid #DCEDFF;
  border-radius:8px;
  max-width:900px;
  margin:0 auto;
  padding:32px 24px;
}
.inner-card{
  background:#fff;
  border-radius:8px;
  border:1px solid #DCEDFF;
  padding:32px 32px 40px;
}
.intro-text{
  font-size:16px;
  line-height:1.6;
  margin:0 0 24px;
  color:#000;
}

/* 支援家具類型與參考尺寸 */
.sub-title{
  font-size:20px;
  font-weight:700;
  margin:0 0 12px;
  color:#0057B8;
}
.sub-desc{
  font-size:14px;
  line-height:1.6;
  margin:0 0 16px;
  color:#000;
}
.supported-types-box{
  background:#F8FBFF;
  border:1px solid #DCEDFF;
  border-radius:6px;
  padding:24px 20px 28px;
  margin-bottom:32px;
}
.type-groups{
  display:flex;
  flex-wrap:wrap;
  gap:24px;
}
.type-group{
  flex:1 1 260px;
  min-width:240px;
}
.type-name{
  font-size:16px;
  font-weight:700;
  color:#E67A00;
  margin:0 0 8px;
}
.item-size-list{
  list-style:none;
  padding:0;
  margin:0;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.size-item{
  display:flex;
  flex-direction:column;
  background:#fff;
  border:1px solid #DCEDFF;
  border-radius:4px;
  padding:8px 10px;
  gap:2px;
}
.item-label{
  font-size:14px;
  font-weight:600;
  color:#000;
}
.item-dim{
  font-size:13px;
  color:#0057B8;
}
.size-note{
  font-size:12px;
  color:#555;
  margin:16px 0 0;
}
.divider{
  height:1px;
  background:#e0ecf7;
  margin:24px 0 0;
}

/* 上傳區 */
.upload-block{
  display:flex;
  flex-direction:column;
  gap:8px;
  margin-bottom:24px;
}
.form-label{
  font-size:16px;
  font-weight:700;
  color:#000;
}
.required-mark{
  color:#d32f2f;
  font-weight:700;
}

/* file input 柔和版 */
.file-input{
  border:1px solid #B0BEC5;
  border-radius:4px;
  padding:8px 10px;
  font-size:15px;
  max-width:360px;
  width:100%;
  background:#fff;
}
.upload-row{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:12px;
}
.btn-clear{
  background:#fff;
  color:#dc3545;
  border:1px solid #dc3545;
  border-radius:4px;
  padding:6px 12px;
  font-size:14px;
  cursor:pointer;
}
.btn-clear:hover{
  background:#dc3545;
  color:#fff;
}
.hint-text{
  font-size:13px;
  color:#444;
  margin:0;
}
.file-info{
  font-size:13px;
  color:#0057B8;
  margin:0;
}
.has-error .file-input{
  border-color:#d32f2f;
}
.field-error{
  margin:0;
  font-size:13px;
  color:#d32f2f;
}

/* 預覽 */
.preview-box{ margin-bottom:32px; }
.preview-label{
  font-size:15px;
  font-weight:700;
  margin:0 0 8px;
}
.preview-image{
  max-width:320px;
  width:100%;
  height:auto;
  display:block;
  border:1px solid #ccc;
  border-radius:4px;
  background:#fafafa;
}

/* 動作按鈕 */
.action-row{
  display:flex;
  flex-wrap:wrap;
  gap:16px;
  align-items:center;
  margin-bottom:32px;
}
.primary-solid-btn,
.primary-outline-btn{
  min-height:44px;
  padding:0 20px;
  font-size:16px;
  font-weight:600;
  border-radius:6px;
  cursor:pointer;
  text-decoration:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  line-height:1.2;
}
.primary-solid-btn{
  background:#0057B8;
  color:#fff;
  border:1px solid #0057B8;
}
.primary-solid-btn:disabled{
  opacity:.5;
  cursor:not-allowed;
}
.primary-solid-btn:not(:disabled):hover{
  filter:brightness(1.08);
}
.primary-outline-btn{
  background:#fff;
  color:#0057B8;
  border:1px solid #0057B8;
}
.primary-outline-btn:hover{
  filter:brightness(1.08);
}

/* 結果區 */
.result-box{
  background:#F8FBFF;
  border:1px solid #DCEDFF;
  border-radius:6px;
  padding:20px 20px 24px;
}
.result-title{
  font-size:20px;
  font-weight:700;
  margin:0 0 12px;
  color:#0057B8;
}
.result-text{
  font-size:15px;
  line-height:1.6;
  margin:0;
  color:#000;
}
.result-text strong{
  color:#E67A00;
}

/* 醒目提示 */
.critical-tip{
  background:#FFF6E0;
  border:1px solid #FFC772;
  border-radius:4px;
  padding:10px 12px;
  font-size:14px;
  line-height:1.5;
  color:#E67A00;
  font-weight:600;
  margin:0 0 16px;
}

/* ============================================================= */
/* ======================== 1024px（平板橫） ========================== */
/* ============================================================= */
@media (max-width: 1024px){
  .ai-consult-layout{
    padding:40px 24px 40px;
  }
  .outer-box{
    padding:28px 20px;
    max-width:100%;
  }
  .inner-card{
    padding:28px 24px 36px;
  }
  .page-title{
    font-size:30px;
    margin-bottom:20px;
  }

  .type-groups{
    flex-direction:column;
    gap:16px;
  }
  .type-group{
    flex:1 1 100%;
    min-width:100%;
  }
}

/* ============================================================= */
/* ======================== 768px（一般手機） ========================== */
/* ============================================================= */
@media (max-width: 768px){
  .ai-consult-layout{
    padding:36px 16px 32px;
  }
  .outer-box{
    padding:24px 16px;
  }
  .inner-card{
    padding:24px 20px 32px;
  }
  .page-title{
    font-size:26px;
    margin-bottom:18px;
  }

  .upload-row{
    flex-direction:column;
    align-items:stretch;
  }

  .file-input{
    width:100%;
  }

  .preview-image{
    max-width:260px;
  }
}

/* ============================================================= */
/* ======================== 480px（小手機） ========================== */
/* ============================================================= */
@media (max-width: 480px){
  .ai-consult-layout{
    padding:32px 12px 28px;
  }
  .outer-box{
    padding:20px 12px;
  }
  .inner-card{
    padding:20px 16px 28px;
  }
  .page-title{
    font-size:22px;
    margin-bottom:16px;
  }

  .file-input{
    padding:3px;
    font-size:14px;
    border-color:#CFD8DC;
  }

  .upload-block{
    gap:6px;
    margin-bottom:20px;
  }

  .btn-clear{
    padding:5px 10px;
    font-size:13px;
  }

  .preview-image{
    max-width:220px;
  }

  .primary-solid-btn,
  .primary-outline-btn{
    width:100%;
    min-height:40px;
    font-size:15px;
  }

  .result-box{
    padding:16px 14px 20px;
  }
}
</style>
