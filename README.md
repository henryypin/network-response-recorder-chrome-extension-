# Network Response Recorder

一個 Chrome 擴充功能，用於記錄並匯出網路請求的 JSON 回應。

## 功能特色

- 🎯 **精準記錄**：只記錄 JSON 格式的 API 回應
- 🔍 **URL 過濾**：支援關鍵字過濾特定網站的請求
- 📁 **分別匯出**：每個 JSON 回應匯出成獨立檔案
- 🕐 **時間戳記**：檔案名稱使用 timestamp 便於管理
- ⚡ **即時監控**：實時顯示記錄狀態和數量

## 安裝方式

1. 下載此專案的所有檔案
2. 開啟 Chrome 瀏覽器
3. 前往 `chrome://extensions/`
4. 開啟「開發人員模式」
5. 點擊「載入未封裝項目」
6. 選擇包含此擴充功能的資料夾

## 使用方法

1. **開始記錄**：點擊擴充功能圖示，然後點擊「開始記錄」
2. **設定過濾**：在 URL 過濾欄位輸入關鍵字（可選）
3. **瀏覽網站**：訪問有 JSON API 的網站
4. **匯出資料**：點擊「匯出所有JSON」下載所有記錄的檔案
5. **清除記錄**：需要時可點擊「清除記錄」

## 檔案結構

```
request-recorder/
├── manifest.json      # 擴充功能配置
├── background.js      # 背景腳本
├── popup.html         # 彈出視窗介面
├── popup.js          # 彈出視窗邏輯
├── style.css         # 樣式表
└── README.md         # 說明文件
```

## 權限說明

- **debugger**：用於攔截網路請求
- **activeTab**：存取目前分頁
- **downloads**：下載 JSON 檔案
- **tabs**：查詢分頁資訊

## 支援的回應格式

目前只記錄 `Content-Type` 包含 `application/json` 的回應。

## 版本資訊

- **版本**：1.0
- **相容性**：Chrome Manifest V3

## 授權

MIT License

## 貢獻

歡迎提交 Issue 和 Pull Request！