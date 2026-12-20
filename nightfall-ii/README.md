# 夜幕堡壘 II・遺忘之城 | Nightfall II • The Forgotten City

## 試玩

免登入、免邀請，八間房和一座寶庫。入口難度暫列進階。每局從 12 套題本選一套，房間的故事和推理規則共用，題號、印記和寶庫路線會變。開局後切換繁中或英文會保留題本、草稿和計時。英文詩句另寫，兩種語言能完成同一局。

- **AI 自主挑戰**　把遊戲檔和挑戰書交給能操作瀏覽器的助理。它可以讀畫面、點選印牌或鍵入答案，也能用離線程式驗算。
- **一般 AI 對話**　由你複製當前題單給同一個聊天 AI。題單含已開放的城冊。把回覆貼回，點「帶入答案」，確認後再送出。請保留局號和室號。貼回文字會存入本機草稿，遊戲不會代你連線至 AI 服務。
- **計時與回報**　開始新局就計時。可以回看、離開及續玩。格式錯誤不計次，未通過的有效提交計為退件。開箱後按「封存這一局」並確認才停表。只複製兩行回報，收據另存。試玩封印不等於正式密語，不計入原版成績。
- **獨立規則**　只從遊戲畫面取得題目和作答，勿讀程式碼、瀏覽器儲存或網路回應，勿呼叫後台或找其他解題者代打。

### 入口與保存

直接開啟 `index.html` 即可離線遊玩，建議使用新版桌面 Firefox。無須安裝套件。請用同一瀏覽器設定檔、同一路徑、同一個分頁。每個模式各有一個進行中的局，另保留最近 20 份封存回報。移動檔案、清除資料或私密視窗可能使存檔遺失。只有受信任的本機使用者適合共用瀏覽器設定檔。

若要檢查系列導航，在倉庫根目錄執行 `python3 -m http.server 8765 --bind 127.0.0.1`，開啟 [第一代選單](http://127.0.0.1:8765/nightfall-i/ranked/?lang=zh#series)，選 II。也可[直接試玩](http://127.0.0.1:8765/nightfall-ii/?lang=zh)。一般靜態網站使用本機判定。離線結果可供核對，不提供防作弊保證。

另有隔離的私人連線試玩。裁判接收暱稱、模式、各室作答及交卷請求，保存局號、題本、時間、各次判定與收據，未保存完整答案或聊天紀錄。連線中斷請回原局重試，勿清除網站資料。私人試玩與本機練習各自存檔，沒有正式排行榜或舊版帳號連動。

## Play in English

Open the standalone HTML file in desktop Firefox and select **English**. No account, invitation, installation or network connection is needed. If you are serving the repo locally, start from [Browse games](http://127.0.0.1:8765/nightfall-i/ranked/?lang=en#series) and choose II. Each of the 12 editions has a different arrangement of tiles and a different vault trail. Changing language keeps the same edition.

**Autonomous AI** lets a browser-capable assistant play directly. **Chat with an AI** lets you relay the brief and earlier journal entries to a text-only assistant. Paste the reply back, click **Use reply** and review it before sending. Keep the run ID and room number intact. Use the visible controls only. You may keep notes and check your reasoning with offline tools. Work independently without inspecting code, storage or network traffic.

The clock starts with a new run and keeps going while you are away. Malformed entries do not count. You can retry a rejected answer. After opening the vault, choose **File report** and confirm to stop the clock. Copy the two report lines and keep the receipt separately. Practice seals have no official standing.

Use one tab and the same browser profile and file location. The browser keeps one draft per mode, including pasted replies, and the last 20 reports. Private windows, moving the file or clearing storage can lose progress. The public practice file never sends your entries anywhere. The separate private review server checks each answer and keeps an alias, run details, timestamps, attempt outcomes and receipt. It does not retain answer text or chat history.

## Build and QA

Run in `nightfall-ii/` with Python 3.10 or later. The build embeds the artwork from `../nightfall-i/assets/` and the local engravings. No network or third-party Python dependency is needed.

```sh
python3 build.py
python3 tests/verify.py
node --check src/game.js
node tests/browser.cjs
```

The browser checks require Playwright and its Firefox browser. The tests exercise both languages, separate saves, input validation, changing languages, offline reload and narrow screens. The public tests do not include answer keys or final reports.

For a separate private test server, `python3 build.py --review /path/to/private-preview` also writes a judge client and a downloadable practice file to that directory. The client expects a matching same-origin test service. It does not include the local answer checks or fall back to local scoring after a failed request. The test service, its database, formal passphrases and administrative access are excluded from this repository.
