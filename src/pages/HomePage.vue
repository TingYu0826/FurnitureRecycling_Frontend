<template>
  <div class="home">
    <!-- hero 藍色大標 -->
    <section class="hero">
      <h1>大型廢棄家具清運線上申請</h1>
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
        <ol class="numbered-list">
          <li>
            因各區清潔隊收運量能不同，案件受理後將依簡訊或以員工通知確認。
          </li>
          <li>
            清運物品的清運時間，簡訊通知受理，並依指定預約時間將物品移出，以免影響市容環境。
          </li>
          <li>
            當地清潔隊未提供到府搬運服務，市民請自行搬至預約申請的社區定點回收地點，放置的時候並以不妨礙交通、用路人安全為原則。此外，若傢俱含有鏡子、玻璃，請自行先敲碎、包起來裝袋丟垃圾車處理。
          </li>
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
        <ol class="step-list">
          <li class="step-item">
            <div class="step-circle">1</div>
            <div class="step-text">
              申請平台的會員，填寫個人資料註冊。
            </div>
          </li>

          <li class="step-item">
            <div class="step-circle">2</div>
            <div class="step-text">
              填寫清運申請內容後，送出，等待案件進行審核。
            </div>
          </li>

          <li class="step-item">
            <div class="step-circle">3</div>
            <div class="step-text">
              在案件進行審核的過程中，可至案件查詢去查看審核的處理狀態。<br />
              (1) 在案件的處理狀態欄為尚未審核時，可以編輯申請內容，或是取消申請。
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- 開始申辦按鈕 -->
    <div class="cta-area">
      <button class="cta-btn" @click="goApply">
        開始申辦
      </button>
    </div>

    <!-- 浮動組件 -->
    <ScrollTopButton />
    <FloatingChatbot />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

import serviceIcon from '../assets/homepage/ServiceDescription-1.png'
import instructionsIcon from '../assets/homepage/ApplicationInstructions-2.png'
import processIcon from '../assets/homepage/ApplicationProcess-3.png'

const router = useRouter()

function goApply() {
  // 你之前有說「開始申辦」其實要導去登入流程
  router.push('/applicationpage')
}
</script>

<style scoped>
.home {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;

  /* 上面 Navbar 是 fixed（在共用元件裡），所以這裡還是要往下推 */
  padding-top: 120px;

  /* 留一些底部空間，避免東西貼到 Footer 身上太擠 */
  padding-bottom: 160px;
}

/* ===== hero 藍色大標 ===== */
.hero {
  background: #0057B8;
  color: #fff;
  border-radius: 22px;
  margin: 0 20px 32px;
  text-align: center;
  padding: 66px 16px;
  font-weight: 800;
}
.hero h1 {
  margin: 0;
  font-size: 44px;
  line-height: 1.4;
  letter-spacing: 0.05em;
  font-weight: 700;
}

/* ===== 卡片說明區塊 ===== */
.section-block {
  margin: 0 20px 32px;
}

/* 標題列（橘icon + 藍字 + 橘箭頭） */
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
  color: #0057B8;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
}
.section-header-arrow {
  color: #E67A00;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  margin-left: 8px;
}

/* 淺藍卡片內容 */
.section-body {
  background: #EAF3FF;
  border-radius: 8px;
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

/* 申請須知：數字列表 */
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

/* 申辦流程：步驟 + 垂直橘線 */
.step-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.step-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
}
.step-circle {
  background: #E67A00;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
  position: relative;
}
.step-circle::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 2px;
  height: 24px;
  background-color: #E67A00;
}
.step-item:last-child .step-circle::after {
  display: none;
}
.step-text {
  font-size: 16px;
  line-height: 1.7;
  color: #1a1a1a;
  font-weight: 500;
}

/* CTA申辦按鈕 區塊 */
.cta-area {
  display: flex;
  justify-content: center;
  margin: 40px 0 64px;
}
.cta-btn {
  background: #0057B8;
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
  background: #0057B8;
}

/* RWD：響應式設計 */
@media (max-width: 768px) {
  .home {
    padding-top: 80px;
    padding-bottom: 120px;
  }

  .hero {
    margin: 0 16px 24px;
    padding: 40px 16px;
  }

  .hero h1 {
    font-size: 32px;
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

  .step-circle {
    width: 24px;
    height: 24px;
    font-size: 12px;
  }

  .step-text {
    font-size: 15px;
  }

  .cta-btn {
    padding: 14px 40px;
    min-width: 180px;
  }
}

@media (max-width: 480px) {
  .home {
    padding-top: 60px;
    padding-bottom: 80px;
  }

  .hero {
    margin: 0 12px 20px;
    padding: 30px 12px;
  }

  .hero h1 {
    font-size: 22px;
  }

  .section-block {
    margin: 0 12px 20px;
  }

  .section-header-icon {
    width: 24px;
    height: 24px;
  }

  .section-header-title {
    font-size: 18px;
  }

  .section-header-arrow {
    font-size: 16px;
  }

  .section-body {
    padding: 16px 20px;
    font-size: 14px;
  }

  .numbered-list {
    font-size: 14px;
    padding-left: 16px;
  }

  .step-circle {
    width: 20px;
    height: 20px;
    font-size: 11px;
    margin-right: 8px;
  }

  .step-circle::after {
    height: 16px;
  }

  .step-text {
    font-size: 14px;
  }

  .cta-area {
    margin: 30px 0 40px;
  }

  .cta-btn {
    padding: 12px 30px;
    font-size: 15px;
    min-width: 160px;
  }
}
</style>
