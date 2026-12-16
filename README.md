# 謎匣｜每日一題推理小遊戲

每天打開一只謎匣，讀情境和線索，從選項中推理出唯一答案。每題有 3 次指認機會，猜錯會打開一條加碼提示；玩完會產生不劇透的燈籠成績格，可以分享到 X。

- 網址：https://redwakame.github.io/factory/
- 純靜態 HTML / CSS / JavaScript，不需要建置，沒有後端。
- 不收集任何個人資料，沒有追蹤碼，也不寫入 Cookie；進度只存在瀏覽器的 localStorage。
- 每天台北時間 00:00 換題。上線日 2026-12-18 為第 1 題；上線前開啟為「試玩」，不計入統計。題庫共 8 題，第 9 天起循環。

## 檔案
| 檔案 | 說明 |
|---|---|
| index.html | 主頁面（含 meta / og 設定） |
| style.css | 樣式與動畫 |
| app.js | 遊戲流程、題號計算、儲存、分享 |
| puzzles.js | 題庫（8 題） |
| og.png | 分享預覽圖 1200×630 |
| favicon.svg | 圖示 |
| manifest.webmanifest | 可加到主畫面 |
| sw.js | 離線快取（只快取本站檔案） |
| .nojekyll | 讓 GitHub Pages 直接提供檔案 |

## 修改上線日
只改 `app.js` 最上方的 `LAUNCH_DATE`。

## 本機預覽
```
python3 -m http.server 8000
```
然後開啟 http://localhost:8000/ 。
