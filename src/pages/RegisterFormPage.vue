<template>
  <!-- 註冊頁面主容器 -->
  <div class="register-page-layout">
    <main class="register-content">
      <!-- 申辦流程 (共用元件) -->
      <ProcessSteps :activeStep="1" />
      <!-- ===== 隱私權條款彈窗 ===== -->
      <div v-if="showPolicy" class="policy-modal" role="dialog" aria-modal="true" aria-labelledby="policyTitle">
        <div class="policy-content">
          <div class="policy-header-row">
            <h2 id="policyTitle" class="policy-title">家具回收通隱私權保護政策</h2>
            <button class="policy-close" @click="closePolicy" aria-label="關閉">✕</button>
          </div>
          <!-- 可捲動內文（條款內容） -->
          <div
              class="policy-body scrollable-text"
              ref="policyScrollEl"
              @scroll="onPolicyScroll"
          >
            <!-- 條款內容 -->
            <p>版次：1.0　發布日期：2025 年 10 月 25 日</p>
            <p><strong>壹、目的</strong><br>
              本系統為協助市民進行大型家具清運申請服務，保障使用者個資安全與隱私權，特訂定本政策。
            </p>
            <p><strong>貳、適用範圍</strong><br>
              本政策適用於使用本系統（含 LINE 登入、案件登記）時之個資蒐集、處理與利用。
            </p>
            <p><strong>參、蒐集內容</strong><br>
              包含姓名、電話、電子郵件、LINE 授權資料等。
            </p>
            <p><strong>肆、使用目的</strong><br>
              1. 進行清運案件受理及通知。<br>
              2. 改善服務品質與系統安全。<br>
              3. 政府統計與研究用途。
            </p>
            <p><strong>伍、保存期間與地區</strong><br>
              資料於中華民國境內依法定需求保存，期滿後刪除或匿名化。
            </p>
            <p><strong>陸、權利</strong><br>
              您可依法申請查閱、刪除、更正個資。
            </p>
            <p><strong>聯絡方式</strong><br>
              recycle@gmail.com
            </p>
            <!-- 讓內容足夠長，避免一進來就到底 -->
            <p style="margin-top: 24px;">
              為確保您確實閱讀，上述文字需捲動至底並等待讀秒完成，方可按下同意。
            </p>
          </div>
          <!-- 狀態列：顯示讀秒與是否捲到底 -->
          <div class="policy-hint">
            <span v-if="secondsLeft > 0">請等待 {{ secondsLeft }} 秒</span>
            <span v-else>讀秒完成</span>
            <span> · </span>
            <span :class="scrolledToBottom ? 'ok' : 'warn'">
              {{ scrolledToBottom ? '已捲到底' : '尚未捲到底' }}
            </span>
          </div>
          <!-- 彈窗底部按鈕 -->
          <div class="policy-btns">
            <button class="cancel-btn" type="button" @click="closePolicy">取消</button>
            <button
                class="agree-btn"
                type="button"
                :disabled="!canAgree"
                @click="confirmPolicy"
            >
              同意
            </button>
          </div>
        </div>
      </div>
      <!-- ===== 主標題 ===== -->
      <h1 class="page-title">勾選會員註冊授權條款</h1>
      <!-- ===== 表單 ===== -->
      <form class="form-block" @submit.prevent="handleSubmit">
        <!-- 姓名欄位 -->
        <div class="form-row">
          <label class="form-label" for="name">姓名</label>
          <input
              id="name"
              v-model="form.name"
              type="text"
              class="form-input"
              placeholder="請輸入姓名"
          />
        </div>
        <!-- 電子郵件欄位 -->
        <div class="form-row">
          <label class="form-label" for="email">電子郵件</label>
          <input
              id="email"
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="請輸入信箱"
          />
        </div>
        <!-- 連絡電話欄位 -->
        <div class="form-row">
          <label class="form-label" for="phone">連絡電話</label>
          <input
              id="phone"
              v-model="form.phone"
              type="tel"
              class="form-input"
              placeholder="請輸入電話"
          />
        </div>
        <!-- 條款確認區（禁止手動勾選，必須透過彈窗） -->
        <div class="agreement-wrap">
          <div class="check-row">
            <input
                id="agree"
                type="checkbox"
                class="agree-checkbox"
                :checked="form.agree"
                @change="onAgreeChange"
            />
            <label class="agree-label" for="agree">
              本人已確認並同意：
              <span class="policy-link" @click="openPolicy">
                《家具回收通隱私權保護政策》
              </span>
            </label>
          </div>
          <!-- 條款細則列表 -->
          <ol class="agreement-list">
            <li>
              本人同意將上述個人資料提供給平台服務(含平台會員系統相關服務)，
              各項措施運用之用，並同意平台定期確認資料之正確性。
            </li>
            <li>
              本人已明瞭「平台的會員使用規範與服務及個人資料使用同意授權」內容。
            </li>
          </ol>
        </div>
        <!-- 底部兩顆按鈕 -->
        <div class="action-row">
          <button type="button" class="primary-solid-btn" @click="joinMember">
            加入會員
          </button>
          <button type="button" class="primary-outline-btn" @click="nextStep">
            下一步
          </button>
        </div>
      </form>
    </main>
    <!-- 回到頂部按鈕 (共用元件) -->
    <ScrollTopButton />
  </div>
</template>

<script setup>
// =========================
// 【Vue 3 Composition API】響應式資料/狀態
// =========================
import { reactive, ref, computed, onBeforeUnmount, nextTick } from 'vue'
// =========================
// 【Vue Router】路由工具
// =========================
import { useRouter } from 'vue-router'
// =========================
// 【全域登入狀態】
// =========================
import { authState } from '../stores/loginState.js'
// =========================
// 【API 匯入】會員註冊
// =========================
import { register } from '@/api/users.js'
// =========================
// 【共用元件】流程條、回頂按鈕
// =========================
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'

// =========================
// 【響應式】表單資料
// =========================
const router = useRouter()
const form = reactive({
  name: '',
  email: '',
  phone: '',
  agree: false // 只能由 confirmPolicy() 設為 true
})

// =========================
// 【響應式】隱私權條款彈窗流程狀態
// =========================
const showPolicy = ref(false)
const policyScrollEl = ref(null)
const scrolledToBottom = ref(false)
const secondsLeft = ref(0)
let timerId = null
const READ_SECONDS = 8 // 需等待的讀秒秒數

// =========================
// 【計算屬性】可否按下「同意」
// =========================
const canAgree = computed(() => scrolledToBottom.value && secondsLeft.value === 0)

// =========================
// 【方法】開啟條款彈窗並重置檢核
// =========================
async function openPolicy () {
  showPolicy.value = true
  scrolledToBottom.value = false
  secondsLeft.value = READ_SECONDS
  startCountdown()
  await nextTick()
  // 滾到頂
  if (policyScrollEl.value) {
    policyScrollEl.value.scrollTop = 0
  }
}
// =========================
// 【方法】關閉條款彈窗
// =========================
function closePolicy () {
  showPolicy.value = false
  stopCountdown()
}
// =========================
// 【方法】條款讀秒控制
// =========================
function startCountdown () {
  stopCountdown()
  timerId = setInterval(() => {
    if (secondsLeft.value > 0) secondsLeft.value--
    if (secondsLeft.value === 0) stopCountdown()
  }, 1000)
}
function stopCountdown () {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}
onBeforeUnmount(() => stopCountdown())
// =========================
// 【方法】偵測條款是否捲到底
// =========================
function onPolicyScroll (e) {
  const el = e.target
  const threshold = 8 // 容錯
  scrolledToBottom.value = el.scrollTop + el.clientHeight >= el.scrollHeight - threshold
}
// =========================
// 【方法】彈窗點「同意」：同時通過讀秒與捲底才生效
// =========================
function confirmPolicy () {
  if (!canAgree.value) {
    alert('請先閱讀至底並完成讀秒')
    return
  }
  form.agree = true
  showPolicy.value = false
}
// =========================
// 【方法】攔截使用者直接勾 checkbox 的行為
// =========================
function onAgreeChange (evt) {
  // 若使用者嘗試「勾選」，強制改回未勾選並打開彈窗
  if (evt.target.checked && !form.agree) {
    evt.target.checked = false
    openPolicy()
    return
  }
  // 允許取消勾選
  if (!evt.target.checked && form.agree) {
    form.agree = false
  }
}
// =========================
// 【方法】加入會員按鈕邏輯（API 串接）
// =========================
async function joinMember () {
  if (!form.name.trim()) { alert('請輸入姓名'); return }
  if (!form.email.trim()) { alert('請輸入電子郵件'); return }
  if (!form.phone.trim()) { alert('請輸入連絡電話'); return }
  if (!form.agree) { alert('請先閱讀並同意隱私權保護政策'); return }

  try {
    const payload = { name: form.name, email: form.email, phone: form.phone }
    // 【API 串接】呼叫 register 進行會員註冊
    const res = await register(payload)
    const data = res?.data || {}
    if (data.userId) {
      authState.setCurrentUser({ userId: data.userId, fullName: data.fullName || data.name, email: data.email, phone: data.phone })
      alert('成功加入會員！')
      router.push('/apply')
      return
    }
    // 本地開發模式下的模擬流程
    if (import.meta.env && import.meta.env.DEV) {
      const mock = { userId: '11111111-2222-3333-4444-555555555555', fullName: form.name, email: form.email, phone: form.phone }
      try { localStorage.setItem('currentUser', JSON.stringify(mock)) } catch {}
      authState.setCurrentUser(mock)
      alert('成功加入會員！（本地模擬）')
      router.push('/apply')
      return
    }
    alert('註冊完成，但伺服器未回傳 userId，請稍後重新登入或聯絡系統管理員')
  } catch (e) {
    console.error('register failed', e)
    alert('註冊失敗，請稍後再試')
  }
}
// =========================
// 【方法】下一步邏輯
// =========================
function nextStep () {
  if (!authState.isLoggedIn) {
    alert('請先加入會員才能進行下一步')
    return
  }
  router.push('/apply')
}
// =========================
// 【方法】表單送出邏輯（僅呼叫加入會員）
// =========================
function handleSubmit () {
  joinMember()
}
</script>

<style scoped>
/* 維持原本樣式，只補上幾個小區塊 */
.register-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}
.register-content { max-width: 900px; margin: 0 auto; padding: 20px 20px 80px; }
.page-title { text-align: center; font-size: 32px; font-weight: 700; margin: 48px 0 40px; color: #000; }

/* ====== 表單 ====== */
.form-block { max-width: 600px; margin: 0 auto; }
.form-row { display: flex; flex-direction: column; margin-bottom: 20px; }
.form-label { font-weight: 700; margin-bottom: 6px; color: #000; }
.form-input { border: 1px solid #000; padding: 8px 10px; font-size: 16px; color: #000; background: #fff; }
.form-input:focus { outline: 2px solid #0057B8; }

/* 條款區 */
.agreement-wrap { margin-top: 32px; margin-bottom: 40px; font-size: 15px; color: #000; line-height: 1.6; }
.check-row { display: flex; align-items: flex-start; margin-bottom: 12px; }
.agree-checkbox { width: 20px; height: 20px; margin-right: 8px; }
.agree-label { font-weight: 700; line-height: 1.6; color: #000; }
.policy-link { color: #1b43a6; text-decoration: underline; cursor: pointer; }

.agreement-list { margin-left: 20px; padding-left: 8px; }
.agreement-list li { margin-bottom: 8px; }

/* 按鈕列 */
.action-row { display: flex; justify-content: center; gap: 24px; }
.primary-solid-btn { min-width: 220px; background: #0057B8; color: #fff; border: none; border-radius: 6px; line-height: 50px; cursor: pointer; font-size: 16px; font-weight: 500; }
.primary-outline-btn { min-width: 220px; background: #fff; color: #0057B8; border: 2px solid #0057B8; border-radius: 6px; line-height: 50px; cursor: pointer; font-size: 16px; font-weight: 500; }

/* 彈窗 */
.policy-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; justify-content: center; align-items: center; z-index: 9999; }
.policy-content { background: #fff; border-radius: 8px; width: 420px; max-height: 80vh; padding: 24px; display: flex; flex-direction: column; color: #000; }
.policy-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.policy-title { font-size: 18px; font-weight: 700; color: #000; margin: 0; }
.policy-close { background: none; border: none; font-size: 20px; cursor: pointer; color: #666; padding: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; }
.scrollable-text { flex: 1; overflow-y: auto; font-size: 14px; line-height: 1.6; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; margin: 12px 0; padding: 8px 0; color: #000; }

/* 狀態列 */
.policy-hint { font-size: 13px; color: #333; margin-bottom: 10px; }
.policy-hint .ok { color: #1a7f37; font-weight: 600; }
.policy-hint .warn { color: #b54708; font-weight: 600; }

.policy-btns { display: flex; justify-content: flex-end; gap: 12px; }
.agree-btn { background: #0057B8; color: #fff; border: none; border-radius: 4px; padding: 8px 16px; cursor: pointer; font-weight: 500; }
.agree-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.cancel-btn { background: #f5f5f5; border: 1px solid #ccc; color: #000; border-radius: 4px; padding: 8px 16px; cursor: pointer; font-weight: 500; }

/* 響應式設計 */
/* 桌面版 - 大螢幕 (1024px+) */
@media (min-width: 1024px) {
  .register-content {
    max-width: 1000px;
    padding: 40px 20px 100px;
  }
  .page-title {
    font-size: 36px;
    margin: 60px 0 50px;
  }
  .form-block {
    max-width: 700px;
  }
  .form-row {
    margin-bottom: 24px;
  }
  .form-input {
    padding: 12px 16px;
    font-size: 18px;
  }
  .form-label {
    font-size: 18px;
    margin-bottom: 8px;
  }
  .agreement-wrap {
    font-size: 16px;
    margin-top: 40px;
    margin-bottom: 50px;
  }
  .action-row {
    gap: 32px;
  }
  .primary-solid-btn, .primary-outline-btn {
    min-width: 250px;
    line-height: 55px;
    font-size: 18px;
  }
  .policy-content {
    width: 500px;
    max-width: 500px;
    padding: 32px;
  }
}

/* 平板版 - 中等螢幕 (769px - 1023px) */
@media (min-width: 769px) and (max-width: 1023px) {
  .register-content {
    max-width: 800px;
    padding: 30px 20px 80px;
  }
  .page-title {
    font-size: 32px;
    margin: 50px 0 40px;
  }
  .form-block {
    max-width: 600px;
  }
  .form-row {
    margin-bottom: 22px;
  }
  .form-input {
    padding: 10px 14px;
    font-size: 17px;
  }
  .action-row {
    gap: 28px;
  }
  .primary-solid-btn, .primary-outline-btn {
    min-width: 230px;
    line-height: 52px;
    font-size: 17px;
  }
  .policy-content {
    width: 450px;
    max-width: 450px;
    padding: 28px;
  }
}

/* 手機版 - 小螢幕 (最大 768px) */
@media (max-width: 768px) {
  .register-content {
    padding: 20px 15px 60px;
  }
  .page-title {
    font-size: 28px;
    margin: 32px 0 32px;
  }
  .form-block {
    max-width: 100%;
  }
  .action-row {
    flex-direction: column;
    gap: 16px;
  }
  .primary-solid-btn, .primary-outline-btn {
    min-width: 100%;
  }
  .policy-content {
    width: 90vw;
    max-width: 400px;
    margin: 20px;
  }
}

/* 極小螢幕 (最大 480px) */
@media (max-width: 480px) {
  .register-content {
    padding: 20px 10px 50px;
  }
  .page-title {
    font-size: 24px;
    margin: 24px 0 24px;
  }
  .form-input {
    font-size: 16px;
    padding: 8px 12px;
  }
  .agreement-wrap {
    font-size: 14px;
  }
  .policy-content {
    width: 95vw;
    max-width: none;
    margin: 10px;
    padding: 20px;
  }
}
</style>
