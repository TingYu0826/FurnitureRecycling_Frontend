# furniturerecycling_frontend

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

# 家具回收通 (Furniture Recycling)

## 專案簡介
這是一個家具回收服務的前端應用程式，使用 Vue 3 + Vite 開發。
提供民眾便利的家具回收申請服務，包含線上申請、案件查詢等功能。

## 技術架構
- **前端框架**: Vue 3
- **建置工具**: Vite
- **路由管理**: Vue Router
- **狀態管理**: Pinia (stores)
- **樣式**: CSS3
- **型別系統**: JSDoc 註解（含範型標註）

## 範型使用說明

本專案使用 JSDoc 範型標註來提供型別提示和文件說明。詳細資訊請參考：
- 📖 [範型使用說明（中文）](./GENERICS_USAGE.md)
- 📖 [Generics Usage Documentation (English)](./GENERICS_USAGE_EN.md)

## 目前完成功能
- ✅ 首頁版面設計
    - 導覽列 (固定式)
    - Hero 區塊 (原先藍色主視覺但修改成banner圖片)
    - 服務說明卡片區
    - 申辦流程展示
    - 回到頂部按鈕
    - 頁尾資訊

## 開發計劃
- 🔄 會員系統 (登入/註冊)
- 🔄 申請清運功能
- 🔄 案件查詢系統
- 🔄 個人資料管理

## 安裝與執行

### 環境需求
- Node.js 16+
- npm 或 yarn

### 安裝步驟
```bash
# 安裝相依套件
npm install

# 開發模式執行
npm run dev

# 建置專案
npm run build
```

## 專案結構
```
src/
├── components/     # 共用組件
├── pages/         # 頁面組件
├── assets/        # 靜態資源
├── stores/        # 狀態管理
└── router.js      # 路由設定
```

## 更新記錄
- 2025/11/01: 專案初始化，完成首頁版面、以及整個平台頁面、元件。
- 2025/11/11: 添加平台logo、專案首頁頂置靜態文字公告，更換成banner圖片、調整平台版面樣式(響應式設計)、
- 2025/11/11: 移除AI客服icon、修改清運申請的未填寫送出申請時，新增欄位提示文字顯示，修改掉網頁提示文字窗、
- 2025/11/11: 增加router方法來阻擋，未登入會員無法進入清運申請頁面填寫送出申請。
- 2025/11/18: 更新首頁banner圖片、更新logo圖片、更新頁籤logo圖片。
- 2025/11/22: 修改首頁banner圖片，將詳細步驟字數更改至精簡，在手機版時才看的到、申辦流程修改成icon圖示顯示的卡片樣式、
- 2025/11/22: 修改登入頁面藍色的色號#0057B8、修改上方導覽列(未登入、已登入)的響應式漢堡選單變成右側滑出的側邊欄顯示的方式。
- 2025/11/26: 新增網頁的AI聊天機器人icon浮動圖示按鈕、新增AI可檢測可回收家具類型功能。
- 2025/11/29: 修改上方導覽列(未登入、已登入)的響應式漢堡選單變成右側滑出的側邊欄顯示的方式、修改首頁的banner圖片在平板與手機響應式
- 2025/11/29: 時，換更換成banner-mobile.png的手機板banner圖片顯示、修改AI可檢測可回收家具類型頁面的響應式樣式。
- 2025/12/06: 修改首頁banner圖片在平板與手機響應式的圖片、修改AI可檢測可回收家具類型在導覽列的位置、更換我的登入會員的ngrok的位址。
- 2025/12/16: 修改首頁banner圖片在平板與手機響應式的圖片、案件查詢的派車進度展開按鈕更換成派車進度詳情按鈕。