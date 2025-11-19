<template>
  <section class="profile-page">
    <!-- 頁面標題：顯示「基本資料」 -->
    <h1 class="page-title">基本資料</h1>

    <!-- 外層大框（淺藍背景，置中） -->
    <div class="outer-box">
      <!-- 內層白底卡片，包住表單內容 -->
      <form class="inner-card" @submit.prevent="saveProfile">
        <!-- 姓名欄位，v-model 綁定 edit.name，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="name">姓名 <span class="required-mark">（必填）</span></label>
          <input
            id="name"
            :class="['form-input', { 'is-invalid': showRequiredErrors && !edit.name.trim() }]"
            type="text"
            placeholder="請輸入姓名"
            v-model="edit.name"
            :disabled="!isEditing"
          />
          <p v-if="showRequiredErrors && !edit.name.trim()" class="field-error" role="alert">姓名為必填</p>
        </div>

        <!-- 電子郵件欄位，v-model 綁定 edit.email，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="email">電子郵件 <span class="required-mark">（必填）</span></label>
          <input
            id="email"
            :class="['form-input', { 'is-invalid': (showRequiredErrors && !edit.email.trim()) || !!emailError }]"
            type="email"
            placeholder="請輸入信箱"
            v-model="edit.email"
            :disabled="!isEditing"
            @input="onEmailInput"
          />
          <p v-if="showRequiredErrors && !edit.email.trim()" class="field-error" role="alert">電子郵件為必填</p>
          <p v-else-if="emailError" class="field-error" role="alert">{{ emailError }}</p>
        </div>

        <!-- 連絡電話欄位，v-model 綁定 edit.phone，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="phone">連絡電話 <span class="required-mark">（必填）</span></label>
          <input
            id="phone"
            :class="['form-input', { 'is-invalid': (showRequiredErrors && !edit.phone.trim()) || !!phoneError }]"
            type="tel"
            placeholder="請輸入電話"
            v-model="edit.phone"
            :disabled="!isEditing"
            @input="onPhoneInput"
          />
          <p v-if="showRequiredErrors && !edit.phone.trim()" class="field-error" role="alert">連絡電話為必填</p>
          <p v-else-if="phoneError" class="field-error" role="alert">{{ phoneError }}</p>
        </div>

        <!-- 上方兩顆按鈕：編輯資料 / 刪除會員 -->
        <div class="btn-row-top">
          <!-- 刪除會員：清空狀態並導回註冊頁 (交換位置) -->
          <button
              type="button"
              class="btn-delete"
              @click="deleteAccount"
              :disabled="isDeleting"
          >
            刪除會員
          </button>
          <!-- 編輯資料：切換編輯/檢視模式 -->
          <button
              type="button"
              class="btn-edit"
              @click="toggleEdit"
          >
            {{ isEditing ? '取消編輯' : '編輯資料' }}
          </button>
        </div>

        <!-- 儲存資料（整行藍色） -->
        <div class="btn-row-bottom">
          <button
              type="submit"
              class="btn-save"
              :disabled="!isEditing"
          >
            儲存資料
          </button>
        </div>
      </form>
    </div>
    <!-- 回到頂部按鈕元件 -->
    <ScrollTopButton />
  </section>
</template>

<script setup>
// =====================================
// ProfilePage.vue - 使用者基本資料管理頁面
// 功能：顯示並編輯會員姓名 / Email / 電話。地址欄位已移除。
// 流程：
// 1. 初始時從 authState 讀取目前登入使用者資料填入 edit。
// 2. 按「編輯資料」進入編輯模式，可修改欄位。
// 3. 按「儲存資料」呼叫後端更新 (PUT /api/app-users/{id})，成功後回寫 authState 與 localStorage。
// 4. 按「刪除會員」清空本地登入狀態並導回 /register（此處僅前端模擬，不真正刪後端帳號）。
// =====================================
import { reactive, ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { authState } from '../stores/loginState.js'
import { updateAppUser, getAppUser, deleteAppUser } from '@/api/appUsers.js'
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'

// =========================
// 【響應式】頁面狀態與表單資料
// =========================
const router = useRouter() // 路由實例
const isEditing = ref(false) // 是否為編輯模式
const isDeleting = ref(false) // 刪除中狀態，用於 disable 按鈕
// 編輯中的暫存資料，初始值來自登入狀態
const edit = reactive({
  name: authState.userName || '',
  email: authState.userEmail || '',
  phone: authState.userPhone || '',
})

// 新增：驗證狀態
const showRequiredErrors = ref(false)
const emailError = ref('')
const phoneError = ref('')

// 抽出共用：以同一份 normalized user 載入並同步狀態
async function fetchUser(userId){
  if(!userId) return
  try {
    const user = await getAppUser(userId)
    if (typeof authState.setCurrentUser === 'function') {
      authState.setCurrentUser(user)
    } else {
      authState.userId = user.userId
      authState.userName = user.fullName
      authState.userEmail = user.email
      authState.userPhone = user.phone
      authState.isLoggedIn = true
      try { sessionStorage.setItem('fr:session','1') } catch {}
    }
    edit.name = user.fullName || ''
    edit.email = user.email || ''
    edit.phone = user.phone || ''
    try {
      localStorage.setItem('fr:currentUser', JSON.stringify({
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        isMember: !!user.isMember,
      }))
      localStorage.setItem('fr:isMember', (!!user.isMember).toString())
    } catch {}
  } catch (e) {
    console.warn('[ProfilePage] fetchUser failed', e)
  }
}

// 新版：掛載時以同一份 normalized user 載入（authState/本地備援）
onMounted(async () => {
  let userId = authState.userId
  if (!userId) {
    try {
      const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
      if (raw) {
        const u = JSON.parse(raw)
        userId = u?.userId
      }
    } catch {}
  }
  if (!userId) return
  await fetchUser(userId)
})

// 當 authState.userId 變動（例如剛登入）時自動抓取
watch(() => authState.userId, (id) => {
  if(id){
    void fetchUser(id)
  }
})

// =========================
// 【方法】切換編輯/檢視模式，取消時還原資料
// =========================
function toggleEdit() {
  if (isEditing.value) {
    // 取消編輯，還原成登入狀態的值
    edit.name = authState.userName
    edit.email = authState.userEmail
    edit.phone = authState.userPhone
    isEditing.value = false
  } else {
    // 進入編輯模式
    isEditing.value = true
  }
}

// 驗證格式
function validateFormat(){
  emailError.value=''; phoneError.value='';
  // email 必填已在 submit 檢查，這裡僅格式
  if(edit.email.trim() && !edit.email.includes('@')) emailError.value='信箱格式錯誤，需包含 @'
  const digits = edit.phone.replace(/\D/g,'')
  if(edit.phone.trim() && digits.length !== 10) phoneError.value='電話號碼需為 10 位數字'
  return !emailError.value && !phoneError.value
}

// =========================
// 【方法】儲存：把表單內容寫回登入狀態（使用 appUsers.js helper）
// =========================
async function saveProfile() {
  if (!isEditing.value) return
  showRequiredErrors.value = true
  if(!edit.name.trim() || !edit.email.trim() || !edit.phone.trim()) return
  if(!validateFormat()) return
  // 取得 userId 的可靠來源
  let userId = authState.userId || null
  try {
    if (!userId) {
      const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
      if (raw) {
        const u = JSON.parse(raw)
        userId = u?.userId || u?.id || null
      }
    }
  } catch {}
  if (!userId) {
    alert('尚未登入，無法更新資料')
    return
  }

  const payload = { fullName: edit.name, email: edit.email, phone: edit.phone }

  try {
    const updated = await updateAppUser(userId, payload) // 已 normalize
    if (typeof authState.setCurrentUser === 'function') {
      authState.setCurrentUser(updated)
    } else {
      authState.userName = updated.fullName || ''
      authState.userEmail = updated.email || ''
      authState.userPhone = updated.phone || ''
    }
    // 回寫表單與本地
    edit.name = updated.fullName || ''
    edit.email = updated.email || ''
    edit.phone = updated.phone || ''
    try {
      const stored = { userId: updated.userId, fullName: updated.fullName, email: updated.email, phone: updated.phone, isMember: !!updated.isMember }
      localStorage.setItem('fr:currentUser', JSON.stringify(stored))
      localStorage.setItem('currentUser', JSON.stringify(stored))
      localStorage.setItem('fr:isMember', (!!updated.isMember).toString())
    } catch {}
    alert('已更新會員資料')
    isEditing.value = false
  } catch (err) {
    console.error('updateAppUser failed', err)
    alert('更新會員資料失敗，請稍後再試')
  }
}

// =========================
// 【方法】刪除會員：呼叫 helper 刪除，清本地狀態並導回首頁
// =========================
async function deleteAccount() {
  if (!confirm('確定要刪除會員資料嗎？')) return

  let userId = authState.userId || null
  try {
    if (!userId) {
      const raw = localStorage.getItem('fr:currentUser') || localStorage.getItem('currentUser')
      if (raw) {
        const u = JSON.parse(raw)
        userId = u?.userId || u?.id || null
      }
    }
  } catch {}
  if (!userId) {
    alert('找不到使用者識別，請先登入')
    return
  }

  isDeleting.value = true
  try {
    await deleteAppUser(userId)
    // 清除本地狀態
    authState.userId = null
    authState.userName = ''
    authState.userEmail = ''
    authState.userPhone = ''
    authState.isLoggedIn = false
    try {
      localStorage.removeItem('userId')
      localStorage.removeItem('fr:currentUser')
      localStorage.removeItem('currentUser')
      localStorage.removeItem('fr:isMember')
      sessionStorage.removeItem('fr:session')
    } catch {}
    alert('會員已刪除')
    try { await router.push({ name: 'register' }) } catch { window.location.href = '/register' }
  } catch (e) {
    console.error('deleteAppUser failed', e)
    alert('刪除失敗，請稍後再試')
  } finally {
    isDeleting.value = false
  }
}

function onEmailInput(){ if(emailError.value) emailError.value=''; }
function onPhoneInput(){ if(phoneError.value) phoneError.value=''; }
</script>

<style scoped>
/* 整頁容器 */
.profile-page {
  background-color: #ffffff;
  font-family: "Noto Sans TC", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  color: #1a1a1a;
  line-height: 1.5;

  max-width: 900px;
  margin: 0 auto;
  padding: 24px 20px 0px;
}

/* 頁面標題：基本資料 */
.page-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #000;
  margin: 0px 0 32px;
}

/* 淺藍大框 */
.outer-box {
  background-color: #DCEDFF;
  border-radius: 8px;
  padding: 40px 20px;   /* ↑↓ 加厚，上下 40px，左右 20px */
  border: 1px solid #DCEDFF;
  max-width: 720px;     /* 略縮寬，讓藍框不那麼大 */
  margin: 30px auto;    /* 跟上方標題距離更舒服 */
}


/* 內層白底卡片 */
.inner-card {
  background-color: #fff;
  border-radius: 8px;
  border: 1px solid #DCEDFF;
  max-width: 600px;
  margin: 0 auto;
  padding: 48px 40px; /* ↑↓ 多留白 */
}

/* 每一列欄位 */
.form-row {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.form-label {
  font-weight: 700;
  margin-bottom: 6px;
  font-size: 15px;
  color: #000;
}

.form-input {
  border: 1px solid #000;
  border-radius: 2px;
  padding: 8px 10px;
  font-size: 16px;
  line-height: 1.4;
}

.form-input:disabled {
  background-color: #f5f5f5;
  color: #555;
  cursor: not-allowed;
}
.form-input:focus {
  outline: 2px solid #0057B8;
}

/* 上面兩顆按鈕：並排 */
.btn-row-top {
  display: flex;
  flex-wrap: wrap;
  gap: 120px; /* ← 調整按鈕之間的間距 */
  margin-top: 24px;/* ← 調整與上方欄位的距離 */
  margin-bottom: 24px;/* ← 調整與下方儲存按鈕的距離 */
  justify-content: flex-start;/* ← 調整按鈕對齊方式 */
}

/* 「編輯資料」按鈕：實心藍 */
.btn-edit {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  min-width: 240px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  line-height: 1.4;
}
.btn-edit:hover {
  filter: brightness(1.05);
}

/* 「刪除會員」按鈕：白底藍框? 你的圖是白底藜框 or 白底淺灰框?
   圖裡看起來是白底、藍字、藍框 */
.btn-delete {
  background: #fff;
  border: 2px solid #0057B8;
  color: #0057B8;
  border-radius: 6px;
  min-width: 240px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}
.btn-delete:hover {
  background-color: #f0f6ff;
}

/* 「儲存資料」按鈕：整行藍色 */
.btn-row-bottom {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.btn-save {
  background: #0057B8;
  color: #fff;
  border: none;
  border-radius: 6px;
  width: 100%;
  max-width: 600px;
  padding: 12px 16px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}

.btn-save:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 必填標示與錯誤提示 */
.required-mark{ color:#d32f2f; font-weight:700; }
.form-input.is-invalid{ border-color:#d32f2f; box-shadow:0 0 0 2px rgba(211,47,47,.15); }
.field-error{ margin:4px 0 0; font-size:14px; color:#d32f2f; line-height:1.4; }

/* ====== RWD ====== */
@media (max-width: 768px) {
  .page-title {
    font-size: 28px;
    margin: 0px 0 24px;
  }

  .outer-box {
    padding: 32px 20px; /* 中等螢幕稍微減少padding */
    max-width: 100%; /* 讓框在小螢幕上更好利用空間 */
  }

  .inner-card {
    padding: 32px 24px; /* 中等螢幕調整padding */
    max-width: 100%;
  }

  .btn-row-top {
    flex-direction: column; /* 垂直排列 */
    align-items: stretch;
    gap: 16px /* 垂直排列時用較小間距 */;
    justify-content: center;
  }

  .btn-edit,
  .btn-delete {
    width: 100%;
    min-width: 0;
    text-align: center;
  }

  .btn-row-bottom {
    margin-top: 8px;
  }

  .btn-save {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .profile-page {
    padding: 0px 16px 60px;
  }

  .page-title {
    font-size: 24px;
  }

  .outer-box {
    padding: 20px 16px; /* 小螢幕進一步減少padding */
    margin: 20px auto; /* 減少與標題的距離 */
  }

  .inner-card {
    padding: 24px 16px; /* 小螢幕最小padding */
  }

  .btn-row-top {
    gap: 12px; /* 小螢幕用更小的間距 */
    margin-top: 20px;
    margin-bottom: 20px;
  }

  .btn-edit,
  .btn-delete {
    min-width: 200px; /* 小螢幕保持合適的按鈕寬度 */
    padding: 12px 16px; /* 稍微增加按鈕高度 */
  }
}
</style>
