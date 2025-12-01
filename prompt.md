請依照以下規格修改前端，後端 API 完全不能變動，也不能增加資料庫欄位。

🎯 核心需求（請嚴格依照這個）

1. 每張照片要有一個前端 UI 使用的名稱（name），可以讓使用者編輯。
2. 這個名稱不需要存進後端，也不需要送到任何 API。
3. 送出申請時，仍然只要傳 photos: [url, url...] 給後端，不包含 name。
4. name 只存在前端的 state，不需要存 DB。

📌 前端要做的事情
A. 找出管理「申請家具項目 + 照片」的頁面

應該是 ApplyPage.vue（但如果不在這裡，請自動搜尋並找到包含圖片上傳 + 項目彙整的檔案）。

B. 修改該頁面的 state

原本應該是這樣：

photos: ["url1", "url2", "url3"]


請改成：

photos: [
{ url: "url1", name: "照片1" },
{ url: "url2", name: "照片2" }
]


其中 name 允許使用者在 UI 中自由編輯。

C. UI 要能編輯每張圖片的 name

例如每張圖片下面增加一個 input：

<input v-model="photo.name" placeholder="輸入圖片名稱" />

D. 送出申請（createApplication 時），請把資料轉回後端需要的格式

後端不接受 name，只接受：

"photos": ["url1", "url2", "url3"]


所以在送 API 時，要做：

const payloadPhotos = photos.map(p => p.url)


然後用 payloadPhotos 填到 DTO。

E. 其他要求

不要更動任何後端格式、欄位或 API 命名。

不要新增後端欄位或資料表。

不要更動 application_items 或 application_item_images 相關後端邏輯。

所有變更都限制在前端。

📦 目標成果

請你完成以下：

找到前端管理家具圖片的主要檔案（可能是 ApplyPage.vue）。

把圖片資料結構改成 {url, name}。

UI 加入圖片名稱的可編輯 input。

送出申請時，自動把 {url, name} 轉回後端需要的 ["url","url"]。

測試並確保 前端送出的 payload 與後端現有程式碼完全相容。