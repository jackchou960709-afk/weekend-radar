# Weekend Radar｜週末去哪

台中活動探索與行程規劃的靜態前端學生專題。包含首頁、探索、活動詳情、收藏、行程與隨機推薦六個頁面。

## 啟動
**不需要 npm、API 金鑰或後端。** 解壓縮後雙擊 index.html 即可預覽；建議使用本機 HTTP 伺服器或 GitHub Pages，以便跨頁收藏與行程共享相同來源的 localStorage。

Windows 亦可在資料夾中開終端機，執行 `python -m http.server 8000`，再開啟 http://localhost:8000 。

## GitHub Pages 上傳
1. 建立 GitHub repository（免費方案使用 Public）。
2. 解壓 ZIP，將 **index.html、其他 HTML、css、js、data、images、README.md 和 .nojekyll** 放在 repository 根目錄。不要上傳 ZIP 本身，也不要再包一層資料夾。
3. Settings → Pages → Build and deployment → Deploy from a branch，選 main / (root)，Save。
4. 等待部署完成，使用 Pages 顯示的正式網址。所有網站內部連結使用相對路徑，可部署到 repository 子路徑。
5. 之後使用 Muse 健檢時，提供正式網址、repository 網址及部署方式「GitHub Pages」，先預覽 PR 再決定是否合併。

## 內容與資料
- 所有活動、日期、價格及地點均為模擬資料，無實際報名或售票功能。
- 活動日期以最近/下一個週六為基準動態計算，週日使用前一天週六；這樣展示時資料不會全部過期。
- 原始活動為 data/events.json，data/events.js 是對應的離線資料鏡像。調整兩者時保持一致；亦可從 JSON 重新生成：
  `node -e "const fs=require('fs');fs.writeFileSync('data/events.js','window.WEEKEND_EVENTS = '+fs.readFileSync('data/events.json','utf8').trim()+';\\n')"`
- images/events.webp 為 AI 生成的六格情境照片，非活動實景。
- 使用 localStorage 保存收藏、行程，僅同一瀏覽器、同一網站來源可讀取。沒有登入、跨裝置同步、GAS、LINE Bot、後端或付費 API。
- 地圖按鈕開啟 Google Maps 地區搜尋，不代表實際活動地點。
- 活動資訊與行程可操作；無網路仍可瀏覽本機內容（地圖需網路）。
