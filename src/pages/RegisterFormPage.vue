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
          <div class="policy-body scrollable-text" ref="policyScrollEl" @scroll="onPolicyScroll">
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
            <p style="margin-top: 24px;">
              請閱讀至內容底部，或等待讀秒完成後，即可按下「同意」。
            </p>
          </div>
          <!-- 狀態列：顯示讀秒與是否捲到底 -->
          <div class="policy-hint">
            <span :class="scrolledToBottom ? 'ok' : 'warn'">
              {{ scrolledToBottom ? '已捲到底（可同意）' : '尚未捲到底' }}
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
      <form class="form-block" @submit.prevent="submitRegister">
        <!-- 姓名欄位 -->
        <div class="form-row">
          <label class="form-label" for="name">姓名 <span class="required-mark">（必填）</span></label>
          <input id="name" v-model="name" type="text" class="form-input" :class="{ 'is-invalid': showRequiredErrors && !name.trim() }" placeholder="請輸入姓名" />
          <p v-if="showRequiredErrors && !name.trim()" class="field-error" role="alert">姓名為必填</p>
        </div>
        <!-- 電子郵件欄位 -->
        <div class="form-row">
          <label class="form-label" for="email">電子郵件 <span class="required-mark">（必填）</span></label>
          <input id="email" v-model="email" type="email" class="form-input" placeholder="請輸入信箱" :class="{ 'is-invalid': (!!emailError) || (showRequiredErrors && !email.trim()) }" @input="clearEmailError" />
          <p v-if="showRequiredErrors && !email.trim()" class="field-error" role="alert">電子郵件為必填</p>
          <p v-else-if="emailError" class="field-error" role="alert">{{ emailError }}</p>
        </div>
        <!-- 連絡電話欄位 -->
        <div class="form-row">
          <label class="form-label" for="phone">連絡電話 <span class="required-mark">（必填）</span></label>
          <input id="phone" v-model="phone" type="tel" class="form-input" placeholder="請輸入電話" :class="{ 'is-invalid': (!!phoneError) || (showRequiredErrors && !phone.trim()) }" @input="clearPhoneError" />
          <p v-if="showRequiredErrors && !phone.trim()" class="field-error" role="alert">連絡電話為必填</p>
          <p v-else-if="phoneError" class="field-error" role="alert">{{ phoneError }}</p>
        </div>

        <!-- 條款確認區（禁止手動勾選，必須透過彈窗） -->
        <div class="agreement-wrap">
          <div class="check-row">
            <input id="agree" type="checkbox" class="agree-checkbox" :checked="agree" @change="onAgreeChange" />
            <label class="agree-label" for="agree">
              本人已確認並同意：
              <span class="policy-link" @click="openPolicy">《家具回收通隱私權保護政策》</span>
            </label>
          </div>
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

        <!-- 底部按鈕（僅保留加入會員） -->
        <div class="action-row">
          <button type="submit" class="primary-solid-btn" :disabled="saving">
            {{ saving ? '送出中…' : '加入會員' }}
          </button>
        </div>
      </form>
    </main>
    <!-- 回到頂部按鈕 (共用元件) -->
    <ScrollTopButton />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authState } from '@/stores/loginState.js'
import ProcessSteps from '@/components/common/ProcessSteps.vue'
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'
import http from '@/api/http'

const router = useRouter()
const route = useRoute()

// 三個欄位（可編輯）
const name = ref('')
const email = ref('')
const phone = ref('')
const saving = ref(false)

// 新增：格式錯誤訊息
const emailError = ref('')
const phoneError = ref('')
function clearEmailError(){ if(emailError.value) emailError.value='' }
function clearPhoneError(){ if(phoneError.value) phoneError.value='' }

// 從路由 query 取得 userId
const userId = computed(() => route.query.userId)

// 同意條款狀態
const agree = ref(false)
const showPolicy = ref(false)
const policyScrollEl = ref(null)
const scrolledToBottom = ref(false)
const canAgree = computed(() => scrolledToBottom.value)
const showRequiredErrors = ref(false)

function onPolicyScroll(e) {
  const el = e.target
  scrolledToBottom.value = el.scrollTop + el.clientHeight >= el.scrollHeight - 8
}
function openPolicy() {
  showPolicy.value = true
  scrolledToBottom.value = false
  // 重置捲動到頂
  requestAnimationFrame(() => { if (policyScrollEl.value) policyScrollEl.value.scrollTop = 0 })
}
function closePolicy() { showPolicy.value = false }
function confirmPolicy() { if (!canAgree.value) return; agree.value = true; closePolicy() }
function onAgreeChange(evt) {
  if (evt.target.checked && !agree.value) { evt.target.checked = false; openPolicy(); return }
  if (!evt.target.checked && agree.value) { agree.value = false }
}

onBeforeUnmount(() => {})

// 掛載時：確認 userId 存在，否則返回首頁；可選：GET 預填
onMounted(async () => {
  if (!userId.value) {
    alert('註冊資訊遺失，請重新登入')
    router.replace('/')
    return
  }
  // 可選：從後端抓現有資料預填（若表單目前為空）
  try {
    const { data } = await http.get(`/api/app-users/${encodeURIComponent(userId.value)}`, { withCredentials: true })
    if (data) {
      if (!name.value)  name.value  = data.fullName || data.name || ''
      if (!email.value) email.value = data.email || ''
      if (!phone.value) phone.value = data.phone || ''
    }
  } catch (e) {
    // 預填失敗不阻斷流程
    console.warn('prefill user failed', e)
  }
})

function validateFormat(){
  emailError.value=''; phoneError.value='';
  const emailVal = (email.value||'').trim();
  if(!emailVal){ /* 必填錯誤在 submit 時由 showRequiredErrors 控制 */ } else if(!emailVal.includes('@')) { emailError.value='信箱格式錯誤，需包含 @'; }
  const digits = (phone.value||'').replace(/\D/g,'');
  if(!phone.value.trim()){ /* 必填錯誤延後顯示 */ } else if(digits.length !== 10){ phoneError.value='電話號碼需為 10 位數字'; }
  return !emailError.value && !phoneError.value;
}

// 新的註冊送出：按下才呼叫 POST /api/app-users/line-register
async function submitRegister() {
  if (!userId.value) return
  showRequiredErrors.value = true
  if (!name.value.trim() || !email.value.trim() || !phone.value.trim()) { return }
  if (!validateFormat()) { return }
  if (!agree.value) { alert('請先閱讀並同意隱私權保護政策'); openPolicy(); return }

  const payload = {
    fullName: name.value.trim(),
    email: (email.value || '').trim(),
    phone: phone.value.trim(),
  }

  saving.value = true
  try {
    await http.put(`/api/app-users/${encodeURIComponent(userId.value)}`, payload, { withCredentials: true })
    // 更新 authState + localStorage，改用 setCurrentUser 統一姓名優先順序
    try { authState.setCurrentUser({ userId: userId.value, fullName: payload.fullName, email: payload.email, phone: payload.phone, isMember: true }) } catch { /* noop */ }
    alert('加入會員成功！')
    router.replace({ path: '/apply', query: { userId: userId.value } })
  } catch (e) {
    console.error(e)
    alert('加入會員失敗，請稍後再試')
  } finally {
    saving.value = false
  }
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
.form-input.is-invalid{ border-color:#d32f2f; outline:2px solid rgba(211,47,47,.2); }
.field-error{ margin:6px 0 0; font-size:14px; color:#d32f2f; line-height:1.4; }

/* 必填標記 */
.required-mark{ color:#d32f2f; font-weight:700; }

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
