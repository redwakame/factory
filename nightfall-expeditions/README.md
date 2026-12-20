# 夜幕堡壘系列共用入口 · Nightfall shared entrance

各代由自己的 `nightfall-*/ranked/entry.js` 載入入口、語言與操作介面。第一代選單只在該代圖示可讀取時提供新入口，受邀原版連結保留。先確認對應裁判已啟用，再發布靜態入口。單獨架設靜態檔案只適合檢視首頁。

Each edition loads the common player controls and its own renderer. Publish its static entrance after enabling the matching referee. The original invitation link remains available. A static preview alone cannot score a run.

## 驗收 · Tests

安裝 Playwright 與 Firefox 後，從儲存庫根目錄執行下列指令。第一項檢查所有已加入的雙語入口、挑戰書、安全說明與空局冊。第二項檢查已加入及尚未加入時的選單。兩者均攔截網路請求，不建立正式場次。

From the repository root with Playwright and Firefox installed, run both checks. The first covers bilingual entrances, letters, safety and empty history. The second covers series navigation with and without a released edition. Both use local fixtures and leave the live judge untouched.

```sh
node nightfall-expeditions/tests/entrance.cjs
node nightfall-i/tests/series.cjs
```
