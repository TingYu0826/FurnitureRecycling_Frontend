<template>
  <!-- 註冊頁面主容器 -->
  <div class="register-page-layout">
    <main class="register-content">

      <!-- 申辦流程 (共用元件) -->
      <ProcessSteps :activeStep="1" />

      <!-- ===== 隱私權條款彈窗 ===== -->
      <div v-if="showPolicy" class="policy-modal">
        <div class="policy-content">
          <div class="policy-header-row">
            <h2 class="policy-title">家具回收通隱私權保護政策</h2>
            <button class="policy-close" @click="closePolicy">✕</button>
          </div>

          <div class="policy-body scrollable-text">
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
          </div>

          <div class="policy-btns">
            <button class="agree-btn" @click="confirmPolicy">同意</button>
            <button class="cancel-btn" @click="closePolicy">取消</button>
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

        <!-- ✅ 條款確認區（含隱私權政策） -->
        <div class="agreement-wrap">
          <div class="check-row">
            <input
                id="agree"
                v-model="form.agree"
                type="checkbox"
                class="agree-checkbox"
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
          <button
              type="button"
              class="primary-solid-btn"
              @click="joinMember"
          >
            加入會員
          </button>

          <button
              type="button"
              class="primary-outline-btn"
              @click="nextStep"
          >
            下一步
          </button>
        </div>
      </form>
    </main>

    <!-- 回到頂部按鈕 (共用元件) -->
    <ScrollTopButton />

    <!-- 浮動聊天機器人 (共用元件) -->
    <FloatingChatbot />
  </div>
</template>

<script setup>
// Vue 3 Composition API
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authState } from '../stores/loginState.js'
import { register } from '@/api/users.js'
import ProcessSteps from '../components/common/ProcessSteps.vue'
import ScrollTopButton from '../components/common/ScrollTopButton.vue'
import FloatingChatbot from '../components/common/FloatingChatbot.vue'

// 路由實例
const router = useRouter()

// 註冊表單資料
const form = reactive({
  name: '',      // 姓名
  email: '',     // 電子郵件
  phone: '',     // 連絡電話
  agree: false   // 條款同意
})

// 隱私權條款彈窗顯示狀態
const showPolicy = ref(false)

// 開啟隱私權條款彈窗
function openPolicy() {
  showPolicy.value = true
}
// 關閉隱私權條款彈窗
function closePolicy() {
  showPolicy.value = false
}
// 同意隱私權條款
function confirmPolicy() {
  form.agree = true
  showPolicy.value = false
}

// 加入會員按鈕邏輯
async function joinMember() {
  // 檢查必填欄位
  if (!form.name.trim()) {
    alert('請輸入姓名')
    return
  }
  if (!form.email.trim()) {
    alert('請輸入電子郵件')
    return
  }
  if (!form.phone.trim()) {
    alert('請輸入連絡電話')
    return
  }
  if (!form.agree) {
    alert('請先勾選同意條款')
    return
  }

  try {
    const payload = { name: form.name, email: form.email, phone: form.phone }
    const res = await register(payload)
    // 假設後端回傳 { userId, fullName, email }
    const data = res?.data || {}
    if (data.userId) {
      authState.setCurrentUser({ userId: data.userId, fullName: data.fullName || data.name, email: data.email, phone: data.phone })
      alert('成功加入會員！')
      router.push('/apply')
      return
    }
    // fallback: local mock only in development
    if (import.meta.env && import.meta.env.DEV) {
      const mock = { userId: '11111111-2222-3333-4444-555555555555', fullName: form.name, email: form.email, phone: form.phone }
      try { localStorage.setItem('currentUser', JSON.stringify(mock)) } catch (e) { /* noop */ }
      authState.setCurrentUser(mock)
      alert('成功加入會員！（本地模擬）')
      router.push('/apply')
      return
    }

    // In production, if backend didn't return userId, notify instead of writing a fake one
    alert('註冊完成，但伺服器未回傳 userId，請稍後重新登入或聯絡系統管理員')
    return
  } catch (e) {
    console.error('register failed', e)
    alert('註冊失敗，請稍後再試')
  }
}

// 下一步按鈕邏輯
function nextStep() {
  if (!authState.isLoggedIn) {
    alert('請先加入會員才能進行下一步')
    return
  }
  router.push('/apply')
}

// 表單送出邏輯（僅呼叫加入會員）
function handleSubmit() {
  joinMember()
}
</script>

<style scoped>
/* 維持原本樣式，只刪掉地址相關區塊 */
.register-page-layout {
  background: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;
}

.register-content {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px 20px 80px;
}

.page-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  margin: 48px 0 40px;
  color: #000;
}

/* ====== 表單 ====== */
.form-block {
  max-width: 600px;
  margin: 0 auto;
}
.form-row {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}
.form-label {
  font-weight: 700;
  margin-bottom: 6px;
  color: #000;
}
.form-input {
  border: 1px solid #000;
  padding: 8px 10px;
  font-size: 16px;
  color: #000;
  background: #fff;
}
.form-input:focus {
  outline: 2px solid #0057B8;
}

/* 條款區 */
.agreement-wrap {
  margin-top: 32px;
  margin-bottom: 40px;
  font-size: 15px;
  color: #000;
  line-height: 1.6;
}
.check-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}
.agree-checkbox {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}
.agree-label {
  font-weight: 700;
  line-height: 1.6;
  color: #000;
}
.policy-link {
  color: #1b43a6;
  text-decoration: underline;
  cursor: pointer;
}

.agreement-list {
  margin-left: 20px;
  padding-left: 8px;
}
.agreement-list li {
  margin-bottom: 8px;
}

/* 按鈕列 */
.action-row {
  display: flex;
  justify-content: center;
  gap: 24px;
}
.primary-solid-btn {
  min-width: 220px;
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  line-height: 50px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
}
.primary-outline-btn {
  min-width: 220px;
  background: #fff;
  color: #0057B8;
  border: 2px solid #0057B8;
  border-radius: 6px;
  line-height: 50px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
}

/* 彈窗 */
.policy-modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.policy-content {
  background: #fff;
  border-radius: 8px;
  width: 420px;
  max-height: 80vh;
  padding: 24px;
  display: flex;
  flex-direction: column;
  color: #000;
}

.policy-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.policy-title {
  font-size: 18px;
  font-weight: 700;
  color: #000;
  margin: 0;
}

.policy-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scrollable-text {
  flex: 1;
  overflow-y: auto;
  font-size: 14px;
  line-height: 1.6;
  border-top: 1px solid #ccc;
  border-bottom: 1px solid #ccc;
  margin: 12px 0;
  padding: 8px 0;
  color: #000;
}

.policy-btns {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.agree-btn {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-weight: 500;
}
.cancel-btn {
  background: #f5f5f5;
  border: 1px solid #ccc;
  color: #000;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-weight: 500;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .register-content {
    padding: 20px 15px 80px;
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

  .primary-solid-btn,
  .primary-outline-btn {
    min-width: 100%;
  }

  .policy-content {
    width: 90vw;
    max-width: 400px;
    margin: 20px;
  }
}

@media (max-width: 480px) {
  .register-content {
    padding: 20px 10px 80px;
  }

  .page-title {
    font-size: 24px;
    margin: 24px 0 24px;
  }

  .form-input {
    font-size: 16px; /* Prevent zoom on iOS */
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
