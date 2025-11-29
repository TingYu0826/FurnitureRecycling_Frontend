<template>
  <div class="home">
    <!-- hero：首頁主視覺區塊 -->
    <section class="hero">
      <!-- 使用 picture：桌機 / 平板 / 手機切不同 banner -->
      <picture>
        <!-- 平板+手機版 Banner（768px 以下） -->
        <source
            :srcset="bannerImgMobile"
            media="(max-width: 768px)"
        />
        <!-- 預設（桌機）Banner -->
        <img
            class="hero-banner"
            :src="bannerImg"
            alt="大型廢棄家具清運線上申請 Banner"
        />
      </picture>

      <!-- 若要點擊整張 banner 前往申請，把上面 picture 換成 RouterLink 包起來 -->
      <!--
      <RouterLink to="/apply">
        <picture>
          <source :srcset="bannerImgMobile" media="(max-width: 768px)" />
          <img class="hero-banner" :src="bannerImg" alt="大型廢棄家具清運線上申請 Banner" />
        </picture>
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
        <p>親愛的市民大家好：</p>
        <p>預約登記案件者，清潔隊受件後會派員到定點清運。</p>
        <p>
          有受件清運的市民，請務必將大型家具拿去定點回收區，清潔隊將會在預約的時間到現場清運。
        </p>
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
        <ol class="numbered-list">
          <li>
            因各區清潔隊收運量能不同，案件受理後將依簡訊或以員工通知確認。
          </li>
          <li>
            清運物品的預約清運時間，簡訊通知受理，並依指定預約時間將物品移出，以免影響市容環境。
          </li>
          <li>
            當地清潔隊未提供到府搬運服務，市民請自行搬至預約申請的社區定點回收地點；含鏡子玻璃者請先處理後丟垃圾車。
          </li>
        </ol>
      </div>
    </section>

    <!-- 區塊：申辦流程（三張卡片＋箭頭） -->
    <section class="section-block">
      <div class="section-header-row">
        <img class="section-header-icon" :src="processIcon" alt="申辦流程" />
        <span class="section-header-title">申辦流程</span>
        <span class="section-header-arrow">▸</span>
      </div>

      <div class="process-body">
        <div class="process-cards">
          <!-- Step 1：登入 / 註冊 -->
          <div class="process-card">
            <div class="process-step-badge">1</div>

            <div class="process-icon-circle">
              <img
                  :src="stepLoginIcon"
                  alt="登入註冊圖示"
                  class="process-icon"
              />
            </div>

            <h3 class="process-card-title">登入/註冊</h3>
            <p class="process-card-text">
              申請登入/註冊平台的會員，填寫基本資料。
            </p>
          </div>

          <!-- 箭頭 -->
          <div class="process-arrow">›</div>

          <!-- Step 2：填寫資料 -->
          <div class="process-card">
            <div class="process-step-badge">2</div>

            <div class="process-icon-circle">
              <img
                  :src="stepInfoIcon"
                  alt="填寫資料圖示"
                  class="process-icon"
              />
            </div>

            <h3 class="process-card-title">填寫資料</h3>
            <p class="process-card-text">
              填寫清運申請內容後，並送出申請，等待案件進行審核。
            </p>
          </div>

          <!-- 箭頭 -->
          <div class="process-arrow">›</div>

          <!-- Step 3：安排清運 -->
          <div class="process-card">
            <div class="process-step-badge">3</div>

            <div class="process-icon-circle">
              <img
                  :src="stepCleaningIcon"
                  alt="安排清運圖示"
                  class="process-icon process-icon--cleaning"
              />
            </div>

            <h3 class="process-card-title">安排清運</h3>
            <ol class="process-card-list">
              <li>未審核階段：可修改或取消申請。</li>
              <li>審核通過：案件進入派車清運流程。</li>
            </ol>
          </div>
        </div>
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
import { useRouter } from 'vue-router'

import ScrollTopButton from '../components/common/ScrollTopButton.vue'

// 【靜態資源】首頁用圖片
import serviceIcon from '../assets/homepage/ServiceDescription-1.png'
import instructionsIcon from '../assets/homepage/ApplicationInstructions-2.png'
import processIcon from '../assets/homepage/ApplicationProcess-3.png'
import bannerImg from '../assets/homepage/banner.png'               // 桌機版 banner
import bannerImgMobile from '../assets/homepage/banner-mobile.png'  // 平板＋手機版 banner

// 申辦流程三張卡片的圖示
import stepLoginIcon from '../assets/homepage/login.png'
import stepInfoIcon from '../assets/homepage/information.png'
import stepCleaningIcon from '../assets/homepage/cleaning.png'

import { authState } from '@/stores/loginState.js'

// 前往申請頁：若未登入則導到登入頁並帶 redirect
const router = useRouter()
function goApply() {
  try {
    const logged =
        authState.isLoggedIn ||
        sessionStorage.getItem('fr:session') === '1' ||
        !!(
            localStorage.getItem('fr:currentUser') ||
            localStorage.getItem('currentUser')
        )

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
  font-family: 'Noto Sans TC', system-ui, -apple-system, BlinkMacSystemFont,
  Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
  padding-top: 40px; /* navbar fixed */
  padding-bottom: 7px;
}

/* ===== hero：改為圖片容器 ===== */
.hero {
  margin: 0 20px 32px;
  border-radius: 22px;
  overflow: hidden; /* 確保圓角作用在圖片 */
}

/* 讓 picture 填滿容器 */
.hero picture {
  display: block;
}

.hero-banner {
  display: block;
  width: 100%;
  height: auto; /* 保持原圖比例 */
  border-radius: 22px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* ===== 共用區塊標題樣式 ===== */
.section-block {
  margin: 0 20px 32px;
}
.section-header-row {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 12px;
}
.section-header-icon {
  width: 32px;
  height: 32px;
  object-fit: contain;
  margin-right: 8px;
}
.section-header-title {
  color: #0057b8;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
}
.section-header-arrow {
  color: #e67a00;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  margin-left: 8px;
}

.section-body {
  background: #eaf3ff;
  border-radius: 22px;
  padding: 24px 28px 24px 36px;
  font-size: 16px;
  line-height: 1.8;
  color: #1a1a1a;
  font-weight: 500;
}
.section-body p {
  margin: 0 0 16px;
}
.section-body p:last-child {
  margin-bottom: 0;
}

.numbered-list {
  margin: 0;
  padding-left: 24px;
  font-size: 16px;
  line-height: 1.7;
  color: #1a1a1a;
  font-weight: 500;
}
.numbered-list li {
  margin-bottom: 12px;
}

/* ===== 申辦流程三卡片樣式 ===== */
.process-body {
  padding-top: 8px;
}
.process-cards {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 24px;
}

.process-card {
  position: relative;
  flex: 1 1 0;
  background: #eaf3ff;
  border-radius: 22px;
  padding: 28px 24px 24px;  /* 底部 padding 稍微加大一點 */
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  height: auto;      /* 高度交給內容撐開 */
  min-height: 260px; /* 保持原本大約的視覺高度 */
  overflow: visible; /* 確保不會裁掉超出的內容 */
}

/* 橘色編號圓圈 */
.process-step-badge {
  position: absolute;
  top: 14px;
  left: 16px;
  width: 40px;
  aspect-ratio: 1 / 1;   /* 保證永遠是正圓 */
  border-radius: 50%;
  background: #ff8a00;
  color: #ffffff;
  font-weight: 700;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 白色圖示圓圈 */
.process-icon-circle {
  width: 150px;
  aspect-ratio: 1 / 1;   /* 保證永遠是正圓 */
  border-radius: 50%;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 24px;
  margin-bottom: 16px;
}

/* icon 本體（避免被拉扁） */
.process-icon {
  max-width: 95px;
  max-height: 95px;
  object-fit: contain;
}

.process-icon--cleaning {
  max-width: 120px;
  max-height: 120px;
}

/* 卡片文字 */
.process-card-title {
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
}
.process-card-text {
  margin: 0;
  font-size: 16px;
  line-height: 1.8;
  font-weight: 500;
  color: #1a1a1a;
}
.process-card-list {
  margin: 0;
  padding-left: 0;
  list-style-position: inside;
  text-align: left;
  font-size: 16px;
  line-height: 1.8;
  font-weight: 500;
  color: #1a1a1a;
}

/* 卡片之間的藍色箭頭 */
.process-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60px;
  font-weight: 700;
  color: #0057b8;
  flex: 0 0 auto;
}

/* 行動按鈕 */
.cta-area {
  display: flex;
  justify-content: center;
  margin: 40px 0 4px;
}
.cta-btn {
  background: #0057b8;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  padding: 16px 60px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  min-width: 220px;
}
.cta-btn:hover {
  background: #0057b8;
}

/* ===== RWD：1024px（平板橫向 / 中等尺寸） ===== */
@media (max-width: 1024px) {
  .home {
    padding-top: 20px;
    padding-bottom: 12px;
  }

  .hero {
    margin: 0 18px 28px;
    border-radius: 20px;
  }

  .section-block {
    margin: 0 18px 28px;
  }

  .section-header-icon {
    width: 30px;
    height: 30px;
  }

  .section-header-title {
    font-size: 26px;
  }

  .section-header-arrow {
    font-size: 19px;
  }

  .section-body {
    padding: 22px 26px;
    font-size: 15.5px;
  }

  .numbered-list {
    font-size: 15.5px;
    padding-left: 22px;
  }

  .process-cards {
    gap: 20px;
  }

  .process-card {
    height: auto;
    min-height: 260px;
  }

  .process-icon-circle {
    width: 140px;
  }

  .process-icon {
    max-width: 90px;
    max-height: 90px;
  }

  .process-icon--cleaning {
    max-width: 110px;
    max-height: 110px;
  }

  .process-arrow {
    font-size: 52px;
  }

  .cta-btn {
    padding: 15px 50px;
    min-width: 200px;
  }
}

/* ===== RWD：平板以下（含手機） ===== */
@media (max-width: 768px) {
  .home {
    padding-top: 10px;
    padding-bottom: 10px;
  }

  .hero {
    margin: 0 16px 24px;
  }

  .section-block {
    margin: 0 16px 24px;
  }

  .section-header-icon {
    width: 28px;
    height: 28px;
  }

  .section-header-title {
    font-size: 24px;
  }

  .section-header-arrow {
    font-size: 18px;
  }

  .section-body {
    padding: 20px 24px;
    font-size: 15px;
  }

  .numbered-list {
    font-size: 15px;
    padding-left: 20px;
  }

  /* 申辦流程改為直式排列 */
  .process-cards {
    flex-direction: column;
    gap: 24px;
  }

  .process-card {
    align-items: center;
    text-align: center;
  }

  .process-card-list {
    text-align: left;
  }

  /* 垂直箭頭 */
  .process-arrow {
    transform: rotate(90deg);
    font-size: 44px;
  }

  .cta-btn {
    padding: 14px 40px;
    min-width: 180px;
  }

  .process-icon-circle {
    width: 130px;
  }

  .process-icon {
    max-width: 85px;
    max-height: 85px;
  }

  .process-icon--cleaning {
    max-width: 105px;
    max-height: 105px;
  }

  /* 關鍵：平板以下一律換成手機版 banner 圖 */
  .hero-banner {
    content: url('../assets/homepage/banner-mobile.png');
  }
}

/* ===== RWD：手機更小調整 ===== */
@media (max-width: 480px) {
  .process-icon-circle {
    width: 100px;
  }

  .process-icon {
    max-width: 65px;
    max-height: 65px;
  }

  .process-icon--cleaning {
    max-width: 80px;
    max-height: 80px;
  }

  .process-card-title {
    font-size: 18px;
  }

  .process-card-text,
  .process-card-list {
    font-size: 14px;
  }

  .process-arrow {
    font-size: 40px;
  }
}
</style>
