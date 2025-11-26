<template>
  <!-- 整個浮動區域 -->
  <div class="floating-chatbot">

    <!-- 聊天視窗（可調整大小） -->
    <div
      v-if="isOpen"
      class="chat-window"
      :style="chatWindowStyle"
    >
      <div class="chat-header">
        <div class="chat-title">🤖 AI 小幫手</div>
        <button class="close-btn" @click="toggleChat">✕</button>
      </div>

      <div class="chat-body" ref="chatBodyRef">
        <div
            v-for="(msg, index) in messages"
            :key="index"
            class="message-row"
            :class="msg.from === 'user' ? 'from-user' : 'from-bot'"
        >
          <div class="message-bubble">
            <div v-if="msg.from === 'ai'" class="message-text" v-html="msg.text"></div>
            <div v-else class="message-text">{{ msg.text }}</div>
          </div>
        </div>

        <div v-if="isLoading" class="loading-row">
          <div class="loading-dot"></div>
          <div class="loading-dot"></div>
          <div class="loading-dot"></div>
        </div>
        <div v-if="errorMsg" class="error-row">{{ errorMsg }}</div>
      </div>

      <form class="chat-input-area" @submit.prevent="sendMessage">
        <textarea
            v-model="userInput"
            class="chat-input"
            placeholder="輸入想問的問題，例如：請幫我解釋這個功能的流程..."
            @keydown.enter.exact.prevent="sendMessage"
        ></textarea>
        <button
            type="submit"
            class="send-btn"
            :disabled="isLoading || !userInput.trim()"
        >
          {{ isLoading ? '思考中...' : '送出' }}
        </button>
      </form>

      <!-- 右下角拖曳手把（桌機顯示） -->
      <div
        class="resize-handle"
        @mousedown.prevent="startResize"
        title="拖曳以調整大小"
      ></div>
    </div>

    <!-- 浮動按鈕：客服機器人圖示 -->
    <button class="chatbot-btn" @click="toggleChat">
      <img :src="chatBotIcon" alt="客服機器人" class="chatbot-icon" />
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick, computed, onBeforeUnmount } from 'vue'
import chatBotIcon from '../../assets/homepage/AIChatBot.png'

// 後端 Chat API URL：/api/ai/chat
const API_BASE = import.meta.env.VITE_API_BASE || ''
const CHAT_API_URL = `${API_BASE}`.replace(/\/$/, '') + '/api/ai/chat'

const isOpen = ref(false)
const userInput = ref('')
const isLoading = ref(false)
const errorMsg = ref(null)
const chatBodyRef = ref(null)

/**
 * ChatMessage DTO
 * from: 'user' | 'ai'
 * text: HTML 字串（AI 回來的是 HTML，以 v-html 呈現）
 */
const messages = ref([
  {
    from: 'ai',
    text: '嗨，我是大型家具回收小幫手，有任何家具處理、是否可回收都可以問我喔！'
  }
])

const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) nextTick(scrollToBottom)
}

const scrollToBottom = () => {
  const el = chatBodyRef.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

async function sendMessage(){
  if (!userInput.value.trim() || isLoading.value) return
  const text = userInput.value.trim()
  userInput.value = ''
  errorMsg.value = null

  // 1) 先把使用者訊息 push 到畫面
  messages.value.push({ from: 'user', text })
  await nextTick(); scrollToBottom()

  isLoading.value = true
  try {
    const payload = {
      messages: messages.value.map(m => ({ from: m.from, text: m.text }))
    }
    const resp = await fetch(CHAT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await resp.json().catch(() => ({}))
    if (!resp.ok || !data.answer) {
      throw new Error(data.error || `AI 回覆失敗 (HTTP ${resp.status})`)
    }
    // 2) 把 AI 回覆（HTML）加入 messages
    messages.value.push({ from: 'ai', text: data.answer })
    await nextTick(); scrollToBottom()
  } catch (err) {
    console.error('Chat API error', err)
    errorMsg.value = err?.message || '發生未知錯誤'
    messages.value.push({ from: 'ai', text: '抱歉，我暫時無法連線到 AI 服務，請稍後再試一次 🥹' })
  } finally {
    isLoading.value = false
  }
}

// 視窗大小（桌機可拖曳調整）
const minW = 280, minH = 320
const maxW = () => Math.min(window.innerWidth - 48, 640)
const maxH = () => Math.min(window.innerHeight - 120, 800)
const winWidth = ref(320)
const winHeight = ref(420)
const resizing = ref(false)
let startX = 0, startY = 0, startW = 0, startH = 0

const chatWindowStyle = computed(() => ({
  width: `${winWidth.value}px`,
  height: `${winHeight.value}px`
}))

function onMouseMove(e){
  const dx = e.clientX - startX
  const dy = e.clientY - startY
  // 由於手把在左上角，向左/上拖曳應增加尺寸，因此需反向使用位移量
  const newW = Math.max(minW, Math.min(startW - dx, maxW()))
  const newH = Math.max(minH, Math.min(startH - dy, maxH()))
  winWidth.value = newW
  winHeight.value = newH
}
function onMouseUp(){
  resizing.value = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
  nextTick(scrollToBottom)
}
function startResize(e){
  // 僅桌機啟用（寬度小於等於 768 ���藏手把）
  if (window.innerWidth <= 768) return
  resizing.value = true
  startX = e.clientX
  startY = e.clientY
  startW = winWidth.value
  startH = winHeight.value
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
})
</script>

<style scoped>
.floating-chatbot {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 9999;
}

/* --- 浮動按鈕 --- */
.chatbot-btn {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  border: none;
  background: #ffffff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.chatbot-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.chatbot-icon {
  width: 28px;
  height: 28px;
}

/* --- 聊天視窗 --- */
.chat-window {
  position: absolute;
  right: 0;
  bottom: 72px;
  /* 預設寬高會被 inline style 覆寫 */
  width: 320px;
  max-height: none; /* 交由 inline height 控制 */
  height: 420px;
  background: #ffffff;
  border: 1px solid #DCEDFF; /* match site card border */
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-size: 14px;
}

/* Header */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #0057B8; /* site primary blue */
  color: #ffffff;
}

.chat-title {
  font-size: 14px;
  font-weight: 600;
}

.close-btn {
  border: none;
  background: transparent;
  color: #ffffff;
  cursor: pointer;
  font-size: 16px;
  padding: 0;
}

/* Body */
.chat-body {
  flex: 1;
  padding: 10px;
  overflow-y: auto;
  background: #f9fafb;
}

.message-row {
  display: flex;
  margin-bottom: 8px;
}

.message-row.from-user {
  justify-content: flex-end;
}

.message-row.from-bot {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 80%;
  padding: 8px 10px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.4;
}

.from-user .message-bubble {
  background: #0057B8; /* site primary */
  color: #ffffff;
  border-bottom-right-radius: 2px;
}

.from-bot .message-bubble {
  background: #E8F2FF; /* light blue to match site */
  color: #111827;
  border-bottom-left-radius: 2px;
}

/* Loading dots */
.loading-row {
  display: flex;
  gap: 4px;
  margin: 4px 0 8px;
  align-items: center;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #0057B8;
  animation: dotPulse 1.2s infinite ease-in-out;
}

.loading-dot:nth-child(2) {
  animation-delay: 0.15s;
}

.loading-dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes dotPulse {
  0%, 80%, 100% {
    transform: scale(0.9);
    opacity: 0.4;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* Input 區 */
.chat-input-area {
  border-top: 1px solid #e5e7eb;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #ffffff;
  /* 保留原樣式，補上右側空間，避免被右下角 resize 手把遮住 */
  padding-right: 28px;
}

.chat-input {
  width: 100%;
  min-height: 48px;
  max-height: 96px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  resize: vertical;
  font-size: 13px;
  font-family: inherit;
}

.chat-input:focus {
  outline: none;
  border-color: #0057B8;
  box-shadow: 0 0 0 1px rgba(0, 87, 184, 0.2);
}

.send-btn {
  align-self: flex-end;
  padding: 6px 12px;
  border-radius: 999px;
  border: none;
  background: #0057B8;
  color: #ffffff;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease;
}

.send-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

.send-btn:not(:disabled):hover {
  background: #004a99; /* darker blue on hover */
  transform: translateY(-1px);
}

.error-row{ color:#dc3545; font-size:12px; margin:6px 8px 10px; }
.message-text{ white-space: pre-wrap; word-break: break-word; }

/* 左上角拖曳手把 */
.resize-handle{
  position: absolute;
  /* 改為左上角位置 */
  left: 6px; top: 6px;
  width: 14px; height: 14px;
  background: linear-gradient(315deg, transparent 0 50%, #CFE3FF 50% 100%);
  border-radius: 2px;
  cursor: nwse-resize; /* 左上角與右下角同向游標 */
  opacity: .9;
}

@media (max-width: 768px){
  .resize-handle{ display: none; }
  /* 手機維持固定大小，避免拖曳體驗不佳 */
}
</style>
