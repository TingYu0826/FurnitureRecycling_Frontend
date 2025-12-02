請依照以下需求，全面修正 ApplyPage.vue 圖片選取與提交邏輯，並確保完全符合我的申請流程：

【主要問題】
目前「圖片已上傳，但未被加入已選家具」，導致送出申請時後端回傳「照片數量與應上傳數量不符」。

原因是：
uploadedPhotos 有圖片  
但 selectedPhotos 永遠是空的  
導致已選照片數量 = 0

【我要的正確行為】
1. 使用者每上傳一張圖片 → 要自動加入 selectedPhotos（避免必須另外勾選）
2. 或者在「添加到已選家具」按鈕被按下時：
   將 uploadedPhotos 內容全數複製到 selectedPhotos。
   （二擇一皆可，但我希望用第二種比較乾淨）

請採用方案 B（加入已選家具時同步 selectedPhotos）：

【方案 B：詳細規格】
按下「添加到已選家具(itemId)」時：
selectedPhotos = uploadedPhotos.map(p => ({
imageUrl: p.url,
imageName: p.name
}))

並在送出 application 時：
item.images = selectedPhotos
而不是使用 uploadedPhotos 或原本的 photos 欄位。

【需修改的檔案與函式】
1. ApplyPage.vue
    - handleImageUpload 或上傳圖片後的處理邏輯（確保 uploadedPhotos 保留圖片的 url 與使用者輸入名稱）
    - addToSelectedItems(itemId)（核心修正在這裡）
      > 這裡要把 uploadedPhotos 轉成符合後端 DTO 格式的 images[]

2. Application submit 時
    - items[i].images 必須來自 selectedPhotos
    - items[i].photos（若仍存在）要完全移除，不再使用

【必要條件】
✔ 送出申請時，每個項目的 images[] 長得像這樣：
{
imageId: uuid（後端自動產生即可，不用前端給）
imageUrl: string
imageName: string
}

✔ selectedPhotos 與 uploadedPhotos 不要混淆
✔ selectedPhotos 才是提交後端的資料來源

【UI 不需變動】
圖片名稱輸入框維持現在的樣子
上傳後的流程也維持不變
但按「添加到已選家具」後，該項目就必須有 images。

【完成標準】
1. application_item_images 資料表會成功新增資料
2. 送出申請時不會再出現「此項需選擇 X 張照片，已選 0 張」
3. 查詢案件時 item.images 可正常顯示 imageUrl 與 imageName

請依照以上完整規格修正 ApplyPage.vue 所有圖片處理邏輯。
如程式內有 photos、photoNames、photoUrls 等舊欄位，請一併清除。
