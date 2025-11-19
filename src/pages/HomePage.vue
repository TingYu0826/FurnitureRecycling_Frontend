<template>
  <div class="home">
    <!-- hero：改成 banner 圖片，首頁主視覺區塊 -->
    <section class="hero">
      <img class="hero-banner" :src="bannerImg" alt="大型廢棄家具清運線上申請 Banner" />
      <!-- 若要點擊整張 banner 前往申請，把上面 img 換成 RouterLink 包起來 -->
      <!--
      <RouterLink to="/apply">
        <img class="hero-banner" :src="bannerImg" alt="大型廢棄家具清運線上申請 Banner" />
      </RouterLink>
      -->
    </section>

    <!-- 區塊：服務說明 -->
    <section class="section-block">
      <div class="section-header-row">
        <img class="section-header-icon" :src="serviceIcon" alt="服務說明" />
        <span class="section-header-title">服務說明</span>
        <span class="section-header-arrow">▸</span>
      </div>
      <div class="section-body">
        <!-- 服務說明內容，靜態文字 -->
        <p>親愛的市民大家好：</p>
        <p>預約登記案件者，清潔隊受件後會派員到定點清運。</p>
        <p>有受件清運的市民，請務必將大型家具拿去定點回收區，清潔隊將會在預約的時間到現場清運。</p>
        <p>相關問題請洽清潔隊電話 04-332-2101</p>
        <p>申請資料請務必填寫，並填寫正確資料，否則一律不受理。</p>
      </div>
    </section>

    <!-- 區塊：申請須知 -->
    <section class="section-block">
      <div class="section-header-row">
        <img class="section-header-icon" :src="instructionsIcon" alt="申請須知" />
        <span class="section-header-title">申請須知</span>
        <span class="section-header-arrow">▸</span>
      </div>
      <div class="section-body">
        <!-- 申請須知內容，靜態條列 -->
        <ol class="numbered-list">
          <li>因各區清潔隊收運量能不同，案件受理後將依簡訊或以員工通知確認。</li>
          <li>清運物品的清運時間，簡訊通知受理，並依指定預約時間將物品移出，以免影響市容環境。</li>
          <li>當地清潔隊未提供到府搬運服務，請自行搬至預約申請的社區定點回收地點；含鏡子玻璃者請先處理後丟垃圾車。</li>
        </ol>
      </div>
    </section>

    <!-- 區塊：申辦流程 -->
    <section class="section-block">
      <div class="section-header-row">
        <img class="section-header-icon" :src="processIcon" alt="申辦流程" />
        <span class="section-header-title">申辦流程</span>
        <span class="section-header-arrow">▸</span>
      </div>
      <div class="section-body">
        <!-- 申辦流程步驟，靜態條列 -->
        <ol class="step-list">
          <li class="step-item">
            <div class="step-circle">1</div>
            <div class="step-text">申請平台的會員，填寫個人資料註冊。</div>
          </li>
          <li class="step-item">
            <div class="step-circle">2</div>
            <div class="step-text">填寫清運申請內容後送出，等待審核。</div>
          </li>
          <li class="step-item">
            <div class="step-circle">3</div>
            <div class="step-text">
              至案件查詢查看處理狀態。<br />
              (1) 尚未審核時可編輯或取消申請。
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- 行動呼籲按鈕區塊 -->
    <div class="cta-area">
      <button class="cta-btn" @click="goApply">開始申辦</button>
    </div>

    <!-- 回頂按鈕元件 -->
    <ScrollTopButton />
  </div>
</template>

<script setup>

// =========================
// 【Vue Router】路由工具（JS 方法）
// =========================
import { useRouter } from 'vue-router'
// =========================
// 【共用元件】回頂按鈕（元件）
// =========================
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
// =========================
// 【靜態資源】首頁用圖片（靜態資源）
// =========================
import serviceIcon from '../assets/homepage/ServiceDescription-1.png'
import instructionsIcon from '../assets/homepage/ApplicationInstructions-2.png'
import processIcon from '../assets/homepage/ApplicationProcess-3.png'
import bannerImg from '../assets/homepage/banner.png'   // 首頁主視覺 banner
import { authState } from '@/stores/loginState.js'

// =========================
// 【JS 方法】前往申請頁
// =========================
const router = useRouter()
function goApply() {
  try {
    const logged = authState.isLoggedIn || sessionStorage.getItem('fr:session') === '1' || !!(localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser'))
    if (logged) {
      router.push('/apply')
    } else {
      router.push({ name: 'login', query: { redirect: '/apply' } })
    }
  } catch {
    router.push({ name: 'login', query: { redirect: '/apply' } })
  }
}
</script>

<style scoped>
.home {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
  padding-top: 40px;   /* navbar fixed */
  padding-bottom: 7px;
}

/* ===== hero：改為圖片容器 ===== */
.hero{
  margin: 0 20px 32px;
  border-radius: 22px;
  overflow: hidden;          /* 確保圓角作用在圖片 */
  background: #f5f7fb;       /* 圖片未載入時的底色 */
}
.hero-banner{
  display:block;
  width:100%;
  height:auto;               /* 保持原圖比例 */
  /* 若想固定比例可改用：height: 280px; object-fit: cover; */
  border-radius: 22px; /* 與外層圓角一致 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.100); /* ← 陰影 */
}

/* ===== 其餘樣式維持 ===== */
.section-block { margin: 0 20px 32px; }
.section-header-row { display:flex; align-items:center; flex-wrap:nowrap; font-weight:700; line-height:1.4; margin-bottom:12px; }
.section-header-icon { width:32px; height:32px; object-fit:contain; margin-right:8px; }
.section-header-title { color:#0057B8; font-size:28px; font-weight:700; display:flex; align-items:center; }
.section-header-arrow { color:#E67A00; font-size:20px; font-weight:700; line-height:1; margin-left:8px; }
.section-body { background:#EAF3FF; border-radius:8px; padding:24px 28px 24px 36px; font-size:16px; line-height:1.8; color:#1a1a1a; font-weight:500; }
.section-body p { margin:0 0 16px; }
.section-body p:last-child { margin-bottom:0; }

.numbered-list { margin:0; padding-left:24px; font-size:16px; line-height:1.7; color:#1a1a1a; font-weight:500; }
.numbered-list li { margin-bottom:12px; }

.step-list { margin:0; padding:0; list-style:none; }
.step-item { display:flex; align-items:flex-start; margin-bottom:16px; }
.step-circle { background:#E67A00; color:#fff; font-weight:700; font-size:14px; width:28px; height:28px; border-radius:50%; display:flex; justify-content:center; align-items:center; margin-right:12px; position:relative; }
.step-circle::after { content:""; position:absolute; top:100%; left:50%; transform:translateX(-50%); width:2px; height:24px; background-color:#E67A00; }
.step-item:last-child .step-circle::after { display:none; }
.step-text { font-size:16px; line-height:1.7; color:#1a1a1a; font-weight:500; }

.cta-area { display:flex; justify-content:center; margin:40px 0 4px; }
.cta-btn { background:#0057B8; color:#fff; font-size:16px; font-weight:600; padding:16px 60px; border-radius:6px; border:none; cursor:pointer; min-width:220px; }
.cta-btn:hover { background:#0057B8; }

/* RWD */
@media (max-width: 768px) {
  .home { padding-top: 10px; padding-bottom: 10px; }
  .hero { margin: 0 16px 24px; }
  .section-block { margin: 0 16px 24px; }
  .section-header-icon { width:28px; height:28px; }
  .section-header-title { font-size:24px; }
  .section-header-arrow { font-size:18px; }
  .section-body { padding:20px 24px; font-size:15px; }
  .numbered-list { font-size:15px; padding-left:20px; }
  .step-circle { width:24px; height:24px; font-size:12px; }
  .step-text { font-size:15px; }
  .cta-btn { padding:14px 40px; min-width:180px; }
}

@media (max-width: 480px) {
  .step-circle { width:24px; height:24px; font-size:12px; margin-right:10px; flex-shrink:0; }
  .step-circle::after { height:36px; width:2px; top:28px; }
  .step-item:last-child .step-circle::after { display:none; }
  .step-text { font-size:14px; flex:1; }
  .step-item { align-items:flex-start; margin-bottom:20px; }
}
</style>
