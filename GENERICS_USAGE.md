# 範型（Generics）使用說明

## 專案中的範型使用情況

這個專案**有使用範型語法**，但僅限於 **JSDoc 註解中的型別標註**，並非 TypeScript 的實際範型實作。

### 1. 專案技術棧

- **前端框架**: Vue 3
- **程式語言**: JavaScript（非 TypeScript）
- **型別系統**: JSDoc 註解

### 2. 範型語法的使用位置

#### 2.1 Promise 範型

在多個 API 函式的 JSDoc 註解中使用了 `Promise<T>` 範型語法：

**檔案位置**: `src/api/applications.js`

```javascript
/**
 * 建立新的申請單
 * @function createApplication
 * @param {Object} payload - 申請單資料
 * @returns {Promise<Object>} 回傳建立後的申請單資料
 * @description 串接 API：POST /api/applications
 */
export const createApplication = (payload) =>
    http.post('/api/applications', payload).then(res => res.data)

/**
 * 取得全部申請單
 * @function getAllApplications
 * @returns {Promise<Array>} 回傳所有申請單陣列
 * @description 串接 API：GET /api/applications
 */
export const getAllApplications = () =>
    http.get('/api/applications').then(res => res.data)
```

**檔案位置**: `src/api/users.js`

```javascript
/**
 * 註冊新會員
 * @function register
 * @param {Object} payload - 會員資料，格式為 { name, email, phone }
 * @returns {Promise<Object>} 回傳註冊結果
 * @description 串接 API：POST /api/auth/register
 */
export function register(payload) {
  return http.post('/api/auth/register', payload)
}

/**
 * App 用戶簡易登入或註冊
 * @function simpleLogin
 * @param {Object} payload - 用戶資料，格式為 { fullName, email, phone }
 * @returns {Promise<Object>} 回傳用戶資訊 { userId, fullName, email }
 * @description 串接 API：POST /api/app-users/simple-login
 */
export async function simpleLogin(payload) {
  const res = await http.post('/api/app-users/simple-login', payload)
  return res.data
}
```

**檔案位置**: `src/api/stations.js`

```javascript
/**
 * @returns {Promise<Object>} 回傳站點詳細資料
 */

/**
 * @returns {Promise<Object>} 回傳建立後的站點資料
 */

/**
 * @returns {Promise<Object>} 回傳更新後的站點資料
 */

/**
 * @returns {Promise<Object>} 回傳刪除結果
 */
```

**檔案位置**: `src/api/publicLookup.js`

```javascript
/**
 * @returns {Promise<Array>} 回傳地點陣列
 */

/**
 * @returns {Promise<Array>} 回傳時段陣列
 */

/**
 * @returns {Promise<Array>} 回傳家具主檔陣列
 */
```

**檔案位置**: `src/api/appUsers.js`

```javascript
/**
 * @returns {Promise<AxiosResponse>} 由後端回傳的包含登入網址的 response
 */

/**
 * @param {string} userId
 * @returns {Promise<Object>} user data
 */
```

### 3. 範型使用的目的

在這個專案中使用 JSDoc 範型標註的主要目的：

1. **提供型別提示**: 讓開發者在使用 IDE（如 VSCode）時獲得更好的自動完成和型別提示
2. **文件說明**: 清楚標註函式的回傳型別，方便其他開發者理解 API 的使用方式
3. **程式碼可讀性**: 提升程式碼的可維護性和可讀性

### 4. 範型語法範例總結

專案中使用的範型類型：

| 範型語法 | 說明 | 出現位置 |
|---------|------|---------|
| `Promise<Object>` | 回傳物件的 Promise | applications.js, users.js, stations.js, appUsers.js |
| `Promise<Array>` | 回傳陣列的 Promise | applications.js, publicLookup.js |
| `Promise<AxiosResponse>` | 回傳 Axios 回應的 Promise | appUsers.js |

### 5. 未來建議

如果專案需要更嚴格的型別檢查，可以考慮：

1. **遷移到 TypeScript**
   - 將 `.js` 檔案改為 `.ts` 檔案
   - 使用真正的 TypeScript 範型語法
   - 獲得編譯時期的型別檢查

2. **保持現有 JSDoc 方式**
   - 繼續使用 JSDoc 註解
   - 配置 VSCode 的 `checkJs` 選項進行型別檢查
   - 不需要改變現有的程式碼結構

### 6. 結論

**是的，這個專案有使用範型語法**，主要是在 JSDoc 註解中用於標註 API 函式的回傳型別。雖然不是 TypeScript 的實際範型實作，但已經提供了基本的型別文件和 IDE 支援。

專案中總共在以下檔案中使用了範型標註：
- `src/api/applications.js` (5 處)
- `src/api/users.js` (3 處)
- `src/api/stations.js` (4 處)
- `src/api/publicLookup.js` (3 處)
- `src/api/appUsers.js` (3 處)

**共計約 18 處使用了 JSDoc 範型標註。**
