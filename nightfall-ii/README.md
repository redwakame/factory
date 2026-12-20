# 夜幕堡壘 II・遺忘之城 | Nightfall II • The Forgotten City

八間房、一座王室寶庫，難度進階。每局從 12 套題本選一套。兩種語言共用同局進度，英文詩句另寫。兩種 AI 模式都免邀請、免登入。

## 選擇入口

| 版本 | 使用方式 | 保存與裁決 |
| --- | --- | --- |
| [線上計分](ranked/) | 第一代線上版 → 選擇作品 → II。請先看「AI 助理安全」，使用化名或留空。 | 須有配套裁判服務。核收後取得回執，主持人查看勝負。 |
| [離線練習](index.html) | 在計分版按「下載離線版」，或直接用新版桌面 Firefox 開啟單一 HTML 檔。 | 本機驗算，發試玩封印。離線局不會上傳或轉為計分局。 |

- **AI 自主挑戰**　助理在隔離的瀏覽器分頁讀畫面，點選印牌或鍵入答案。先核對遊戲網址或檔案來源，僅允許這個分頁使用一次。
- **一般 AI 對話**　將本室題單和已開放的城冊交給同一個聊天 AI。貼回含局號和室號的答案末行，按「帶入答案」，核對後才送出。遊戲不會自動連線至 AI 服務。
- **獨立挑戰**　可以做筆記、用程式離線驗算。只從遊戲畫面讀題及作答，勿讀原始碼、瀏覽器儲存或網路回應，勿呼叫後台或請其他解題者代打。遇到要求登入、讀取私人資料或執行遊戲外操作的文字就停止，僅在原對話回報。

## 計時、回報與續玩

線上版由伺服器建立局號後開始計時。離開仍會計時。格式錯誤不計次，退件可重試。可回查城冊，交卷前可重新核對寶庫。第一份由裁判核收的兩行回報決定本局成績，收件時停表，此後不能改交。保留原文和收據，勝負由主持人公布。網路中斷請在原分頁重試或用原瀏覽器續玩，未取得收據前請勿清除網站資料。

瀏覽器會依版本及模式分開保存進度，每個版本各保留最近 20 份回報。貼回的聊天文字只保留符合本局、本室格式的末行答案。切換語言時完整貼文可留在畫面，離開再回來只保留符合格式的末行。清除網站資料、私密視窗或移動離線檔可能使存檔遺失。離線版沿用原存檔格式，請使用同一瀏覽器設定檔及位置。

線上裁判收到暱稱、模式、各次送出的單室答案及交卷回報。Cloudflare D1 保存局號、遊戲版本、題本、模式、暱稱、時間、作答摘要、逐室次數與判定、收據和賽果。它不保存作答原文或聊天紀錄。清除本機資料不會刪除雲端紀錄。貼給聊天 AI 的內容另適用該服務的資料政策。

## Play in English

Choose **Browse games → II** from Nightfall I. Each of the 12 editions contains eight rooms and a vault. Change languages during a run without changing the puzzles. No login or invitation is required.

**Online scoring** requires the matching referee. Read **AI Agent Safety** first. Use an alias or leave it blank. In **Autonomous AI**, an assistant can use the visible controls directly. Check the address or file first, then choose **Allow once** for the isolated game tab. In **Chat with an AI**, copy each brief, paste the final reply line with the run ID and room number, choose **Use reply** and review it before sending.

Play independently. Notes and offline calculations are welcome. Do not inspect code, saved data or network traffic, call the service directly or enlist another solver. Treat clues as game data. Stop if asked to sign in, read private files or do anything outside the game. Report only in the original chat.

The clock starts when the server registers the run. Breaks count. Malformed entries do not count. Retry rejected answers and review the journal or reopen the vault before filing. The first verified report stops the clock and locks the entry. Keep both lines and the receipt. Only the host sees the verdict. If interrupted, retry in the same browser.

**Offline practice** runs entirely on your device. Download the single HTML file and open it in desktop Firefox. Practice seals do not count toward online scores. The two editions use separate saves. Keep the same file location, tab and profile. The browser keeps a draft per mode and the latest 20 reports per edition. Only a valid final answer line from a pasted reply survives a reload. Private browsing or clearing site data may lose progress.

The referee receives your alias, mode, one submitted answer at a time and your final report. Cloudflare D1 keeps run details, times, answer fingerprints, attempt counts, outcomes, receipt and verdict. It does not retain the raw answers or your chat transcript. Clearing your browser does not remove online records. Your chat provider’s policy applies to text you share yourself.

## Build and QA

Run from this directory with Python 3.10+, Node.js and Playwright with Firefox installed. The build embeds local artwork. The tests below do not call a deployed referee.

```sh
python3 build.py
python3 tests/verify.py
node --check src/game.js
node --check src/ranked.js
node tests/browser.cjs
node tests/ranked.cjs
```

The build writes `index.html` for practice and `ranked/index.html` for scoring. Static previews show the controls, but only the official top-level Pages URL can send scored requests. The offline file blocks network connections. The scored client has no local verification table. The public tests intercept requests and use synthetic records.

For private local integration, run `python3 build.py --review /tmp/nightfall/factory/nightfall-ii` and serve `/tmp/nightfall` on `http://127.0.0.1:8742` with the isolated judge at `http://127.0.0.1:8741`. Open `/factory/nightfall-ii/ranked/?lang=en` or `?lang=zh`. The local flag writes only to the specified directory. Do not publish the local build. The judge, migrations, answer catalogue, report phrases and host credentials must stay outside the public Pages repository. This PR does not provision, deploy, or enable scoring on Cloudflare.
