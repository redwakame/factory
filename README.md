# 謎匣｜每日一題推理小遊戲

每天打開一只謎匣，讀情境和線索，從 4 個選項中推理出唯一答案。每題有 3 次指認機會，前兩次猜錯會各打開一條加碼提示。玩完會產生不劇透的燈籠成績格，可以分享到 X。

- 網址：https://redwakame.github.io/factory/
- 純靜態 HTML / CSS / JavaScript，不需要建置，沒有後端。
- 第一次開啟時，瀏覽器語言以 `zh` 開頭就顯示繁體中文，其他語言顯示英文。按「中 / EN」會把偏好記在 `mizia:lang`。
- 兩種語言共用 v1.0 的選項 ID、`mizia:day:*`、`mizia:settings` 與 `mizia:stats`。猜測、筆記和統計都保存在瀏覽器的 localStorage。
- 無追蹤碼、Cookie 或外部資源。點選「分享到 X」才會開啟 X 的發文頁面，玩家自行決定是否發布。
- 每天台北時間 00:00 換題。上線日 2026-12-18 為第 1 題；上線前開啟為「試玩」，不計入統計。題庫共 8 題，第 9 天起循環。

## 檔案
| 檔案 | 說明 |
|---|---|
| index.html | 主頁面（含 meta / og 設定） |
| style.css | 樣式與動畫 |
| app.js | 遊戲流程、題號計算、儲存、分享 |
| puzzles.js | 繁中題庫、選項 ID、圖示、難度與答案 |
| puzzles.en.js | 英文情境、問題、選項名稱、線索、提示與詳解 |
| verify_en.py | 英文題庫窮舉驗證，只使用 Python 3 標準函式庫 |
| village.svg、stars.svg、paper.svg | 山城夜景、星空與紙紋。謎匣與燈籠內嵌於 index.html |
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

## 驗證英文題庫

```sh
python3 verify_en.py
```

腳本會讀取兩份題庫，依每題規則列舉可能的排列或組合，檢查所有符合線索的情況是否指向同一個選項 ID，並確認兩條加碼提示可同時成立。輸出的數字依序代表只套用線索、加入第一條提示、加入兩條提示後剩餘的配置數。配置可以有多種，答案必須唯一。

修改題目時請一併檢查英文故事與程式中對應的條件。驗證器會比對問題、選項、線索和提示的原文，情境與詳解仍需人工核對。
