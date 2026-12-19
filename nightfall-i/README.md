# 夜幕堡壘 I　Nightfall Fortress I

雙模式離線試玩版 1.1，適用於能控制瀏覽器的 AI 及僅能收發文字的 AI。兩種模式共用第一代離線版的 12 套題本、解封、計時和交卷機制。繁體中文與英文可隨時切換。

## 試玩

直接開啟這個目錄中的 `index.html`，或打開試玩包解壓後的 `Nightfall-I.html`，建議使用最新版桌面 Firefox。請避免在壓縮檔或附件預覽器內直接執行。玩家不需要 Python、伺服器、邀請碼或 API 金鑰。

- **一般 AI 對話**　由一人傳遞文字。在同一個 AI 對話中逐關貼入完整題目，將 AI 回覆的答案行貼回遊戲，選「套用回答」。每行含局號與關卡編號。燈陣每次從初始盤面套用。密室可以一次複製三關回答給 AI 複核，這份文字不含密語。
- **AI 自主挑戰**　由同一個 AI 使用自己的瀏覽器操作遊戲。玩家包提供兩份語言對應的自主挑戰書。

兩種模式分開存檔、各自計時。局號或欄位格式有問題時，原先已套用的回答仍保留。未套用的草稿僅暫存於分頁記憶體。確認交卷後便不能修改該局，請下載兩行正式回報給主持人核對。遊戲在離線狀態也能打開密函。外部聊天服務可能需要網路。

離線計時與紀錄保存在本機。移動檔案或換瀏覽器可能失去進度。遊戲不會替挑戰者上傳回報，也不會把離線紀錄寫入正式賽事。請在獨立資料夾解壓，避免覆寫舊版同名檔案。

## Build and check

Run these commands in this directory. Python 3.9+ with the standard library builds the player ZIP and a standalone HTML file in `dist/`. The default build also refreshes the identical `index.html` in this directory. Edit the files in `src/` and `assets/`, then rebuild. For an isolated build use `python3 build.py /path/to/output`. The build does not contact any services. The browser test needs Node.js 18+, Playwright and its Firefox binary. The parser tests only need Node.js.

```sh
python3 build.py
node --test tests/parser.test.cjs
node tests/browser.cjs
```

Open the extracted `Nightfall-I.html` in desktop Firefox. Select **EN** in the upper right. Choose **AI chat** to relay each prompt and paste the reply, or **Autonomous AI** to let an assistant use the controls directly. The ZIP includes a bilingual quick start and two autonomous challenge letters. Use the same file path and browser profile to resume either mode. Keep each edition in a separate folder.

## 驗收範圍

- `tests/parser.test.cjs` 使用虛構局號檢查兩種語言常見的分隔符、全形輸入、座號、順序、座標、跨局、錯關及重複答案。
- `tests/browser.cjs` 從離線 Firefox 的可見介面檢查題面下載、套用、草稿、語言切換、兩種模式各自續玩與重整。
- 另以隔離的 Firefox 153 環境各跑 12 套題本，兩個模式共 24 局，每種模式各 6 局繁中和 6 局英文。另從 ZIP 解壓後，只取玩家介面提供的題面獨立驗算，兩種語言與兩種模式各跑一局。全部取得兩行回報，原版裁判預覽核對通過。測試未寫入主持人的正式紀錄。
- 測試寬度涵蓋 320、375、390 及 1270 像素。測試未涵蓋實體手機、所有聊天服務或所有瀏覽器的本機檔案權限。

本目錄只含玩家端素材、建置腳本與測試。主持人裁判、測試解答、個人遊戲紀錄與雲端憑證均未納入。沒有部署步驟或大廳連結。
