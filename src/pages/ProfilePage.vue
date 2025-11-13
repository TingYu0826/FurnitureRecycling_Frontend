幫我將程式碼給詳細的中文註釋，因為之後有同學要接手串API，我怕她看不懂我寫的
ProfilePage.vue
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
          <label class="form-label" for="name">姓名</label>
          <input
              id="name"
              class="form-input"
              type="text"
              placeholder="請輸入姓名"
              v-model="edit.name"
              :disabled="!isEditing"
          />
        </div>

        <!-- 電子郵件欄位，v-model 綁定 edit.email，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="email">電子郵件</label>
          <input
              id="email"
              class="form-input"
              type="email"
              placeholder="請輸入信箱"
              v-model="edit.email"
              :disabled="!isEditing"
          />
        </div>

        <!-- 連絡電話欄位，v-model 綁定 edit.phone，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="phone">連絡電話</label>
          <input
              id="phone"
              class="form-input"
              type="tel"
              placeholder="請輸入電話"
              v-model="edit.phone"
              :disabled="!isEditing"
          />
        </div>

        <!-- 地址欄位，v-model 綁定 edit.address，編輯模式可輸入 -->
        <div class="form-row">
          <label class="form-label" for="address">地址</label>
          <input
              id="address"
              class="form-input"
              type="text"
              placeholder="請輸入地址"
              v-model="edit.address"
              :disabled="!isEditing"
          />
        </div>

        <!-- 上方兩顆按鈕：編輯資料 / 刪除會員 -->
        <div class="btn-row-top">
          <!-- 編輯資料：切換編輯/檢視模式 -->
          <button
              type="button"
              class="btn-edit"
              @click="toggleEdit"
          >
            {{ isEditing ? '取消編輯' : '編輯資料' }}
          </button>

          <!-- 刪除會員：清空狀態並導回註冊頁 -->
          <button
              type="button"
              class="btn-delete"
              @click="deleteAccount"
          >
            刪除會員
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
// =========================
// 【Vue 3 Composition API】響應式資料
// =========================
import { reactive, ref } from 'vue'
// =========================
// 【Vue Router】路由工具
// =========================
import { useRouter } from 'vue-router'
// =========================
// 【全域登入狀態】
// =========================
import { authState } from '../stores/loginState.js'
// =========================
// 【共用元件】回到頂部按鈕
// =========================
import ScrollTopButton from "@/components/common/ScrollTopButton.vue";

// =========================
// 【響應式】頁面狀態與表單資料
// =========================
const router = useRouter() // 路由實例
const isEditing = ref(false) // 是否為編輯模式
// 編輯中的暫存資料，初始值來自登入狀態
const edit = reactive({
  name: authState.userName || '',
  email: authState.userEmail || '',
  phone: authState.userPhone || '',
  address: authState.userAddress || '',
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
    edit.address = authState.userAddress
    isEditing.value = false
  } else {
    // 進入編輯模式
    isEditing.value = true
  }
}

// =========================
// 【方法】儲存：把表單內容寫回登入狀態
// =========================
function saveProfile() {
  if (!isEditing.value) return

  if (!edit.name.trim()) {
    alert('姓名不可為空')
    return
  }

  // 回寫到全域狀態
  authState.userName = edit.name
  authState.userEmail = edit.email
  authState.userPhone = edit.phone
  authState.userAddress = edit.address

  // TODO: 這裡可串接 API 更新會員資料
  // 例如：await updateUserProfile(edit)

  alert('已更新會員資料')
  isEditing.value = false
}

// =========================
// 【方法】刪除會員：清空狀態 + 視同登出 + 導回註冊頁
// =========================
function deleteAccount() {
  const ok = confirm('確認要刪除會員資料嗎？此動作將無法復原')
  if (!ok) return

  authState.isLoggedIn = false
  authState.userName = ''
  authState.userEmail = ''
  authState.userPhone = ''
  authState.userAddress = ''

  // TODO: 這裡可串接 API 刪除會員資料
  // 例如：await deleteUserProfile()

  alert('您的會員資料已刪除')
  router.push('/register')
}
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
    gap: 16px; /* 垂直排列時用較小間距 */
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
