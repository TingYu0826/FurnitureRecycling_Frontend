我現在要你幫我在前端實作一個功能，請你按照我的規格修改程式碼，不要自行簡化或改變邏輯。以下是完整需求：

📌 【功能目標】

目前後端的 API /api/applications/{id} 已經會回傳每張圖片的結構：

"images": [
{
"imageId": "...",
"imageUrl": "https://xxx...",
"imageName": "照H1"
}
]


我要你把前端「案件查詢」與「案件建立成功」這兩個頁面（以下兩檔之一或兩個皆有）：

CaseCreatedPage.vue

CaseQueryPage.vue

改成不再顯示圖片檔名，而是顯示 imageName。

🟦 【前端需要做的事】
1. 查詢案件顯示頁（CaseCreatedPage.vue / CaseQueryPage.vue）
   ❗原本行為：

前端是用類似以下方式顯示圖片：

<img :src="photoUrl" />
<span>{{ originalFileName }}</span>


但這些 originalFileName 是舊欄位，後端已經不回傳了。

👉 新行為：

請改成從後端的 item.images 讀取正確欄位：

顯示圖片 → image.imageUrl

顯示圖片名稱 → image.imageName

📌新的顯示格式應該像這樣：
<div v-for="image in item.images" :key="image.imageId" class="case-image-block">
  <img :src="image.imageUrl" class="case-image" />

  <div class="image-name">
    {{ image.imageName || "未提供名稱" }}
  </div>
</div>

📌 注意：

如果前端任何地方還在用舊欄位 photos、photoUrls、photoNames，請全部改成 images。

保證 UI 設計不變，只替換資料來源與顯示文字。

🟦 【資料結構】

後端 ApplicationItem 回傳格式如下：

{
"itemId": "uuid",
"itemName": "雙人座沙發",
"quantity": 2,
"images": [
{
"imageId": "uuid",
"imageUrl": "https://xxxxx",
"imageName": "照H1"
}
]
}


請務必依照這個結構實作，不要猜測。

🟦 【務必確認或修正的地方】
1. items 迴圈內取出 item.images

如果頁面目前用的是：

item.photos

item.photoList

item.photoUrls

務必全部改為：

item.images

2. UI 渲染圖片時務必顯示 image.imageName

而不是檔名，也不是 URL。

3. 不能去動後端 API，也不能改 DTO

這次修改完全在前端。

🟦 【產出內容】

請一次給我：

所有需要修改的 Vue 檔案路徑

每一檔案完整的修改後程式碼（不是 diff，而是整份可直接貼上取代的）

如果需要新增 CSS，請在修改後 Vue 裡直接附上 <style>

請確保完全符合上面的資料結構，不要使用錯誤欄位

🟦 【語氣要求】

請你：

不要做任何猜測

不要省略步驟

不要回答「這看起來已經沒問題」

一定要給完整修改後程式碼

📌 完成後我會逐檢查並貼回結果，請保持等待。


我真正的需求如下，請依照需求修改前端 ApplyPage.vue 的圖片名稱編輯邏輯，並修正所有相關流程：

【我的目標】
1. 上傳照片後，前端顯示的檔名（例如 2024_Predator_Default_3840x2400.jpg）要變成可編輯的 input。
2. 不要另外增加一個 input 放在檔名右邊。
3. 我希望「檔名本身」就變成可輸入欄位，預設值＝原本檔名。
4. 使用者輸入的內容要存成 imageName（送給後端）。
5. 案件查詢頁與案件建立成功頁要顯示 imageName（而不是原始檔名，也不是 URL）。
6. ApplyPage.vue、CaseQueryPage.vue、CaseCreatedPage.vue 要完全同步使用 image.imageName。

【具體要求】
- 上傳後顯示：
  <input v-model="photo.name" />
  而 photo.name 的初始值必須是原始檔名。
- 刪除該圖片名稱 input。
- 刪除「照片H1 / 照片2222」這種額外 input。
- 將原本顯示檔名的 <span> 或 <a> 全部換成可編輯 input。
- 建立 ApplicationItem 時，images 陣列每個項目要包含 image_url + image_name。
- image_name = 使用者編輯後的 input 內容。

請依照以上需求完整修改所有前端邏輯（ApplyPage.vue / CaseQueryPage.vue / CaseCreatedPage.vue）。
並將檔名本身改成可編輯 input，而不是額外加一欄。
