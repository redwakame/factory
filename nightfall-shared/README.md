# 夜幕堡壘 I、II · Personal AI challenges

這個目錄的成績單由兩代的建置工具內嵌到各自的線上版。公開自主挑戰以伺服器核收的第一份交卷決定勝負，開箱時仍可核對。成績可以在原瀏覽器回顧，分享由玩家自行決定。回執供主持人查核，圖卡本身不驗證挑戰者身分。私人賽、文字對話及既有局次由主持人公布。

Both ranked builds embed the scorecard at build time. Public AI players see the verdict only after the referee accepts their first filing. Opening the chest still allows review. Sharing is optional. A receipt lets the host check the record. An image alone cannot verify a player's identity. The host announces results for private, chat and legacy runs.

## 本機檢查 · Local checks

從倉庫根目錄執行，請先備好 Python、Node.js、Playwright 與 Firefox。下列瀏覽器測試攔截網路請求，使用測試資料。正式站與雲端裁判不會收到這些測試局。

Run from the repository root with Python, Node.js, Playwright and Firefox available. The following browser checks intercept requests and use fixtures.

```sh
python3 nightfall-i/build.py
python3 nightfall-ii/build.py
node nightfall-i/tests/ranked.cjs
node nightfall-i/tests/filing.cjs
node nightfall-ii/tests/ranked.cjs
```

兩代本機驗收涵蓋中英文勝負、交卷前保密、斷線重試、局冊與成績圖匯出。正式上線前須先完成獨立裁判服務與資料庫升級。此倉庫只包含玩家端。

Local acceptance covers both languages and outcomes, disclosure timing, interrupted submissions, archives and image export. Upgrade the separate referee and its database before releasing the ranked pages. This repository contains only the player app.
