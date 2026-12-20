# 夜幕堡壘 V · 長明宮 | Nightfall V · The Everlit Palace

[繁體中文](ranked/?lang=zh) · [English](ranked/?lang=en)

大雪前夜，有人熄了長明燈。通過十二個值房，趕在封宮前重新掌燈。

## 遊玩方式

1. 先讀「說明」和「AI Agent Safety」。選定語言、暱稱與挑戰模式。「複製挑戰書」可先給助理看遊戲規則，按「開始挑戰」才開始計時。本局語言隨之固定。
2. 公開 AI 自主挑戰由裁判在收件時公布結果。私人 AI 自主挑戰與一般 AI 對話由主持人公布勝負。一般 AI 對話可使用「傳遞題面」，由玩家操作遊戲、轉交當前畫面和填入答覆。
3. 「行記」可重讀已開放的題頁，也可回訪走過的地方。手機可放大畫面再左右移動。可選擇開啟環境音。全程沒有提示。
4. 每次有效送出計一次。連錯三次起須等候，最長六十秒。等待期間仍可翻閱行記。格式錯誤及等候期間的送出不計次。
5. 離開遊戲仍會計時。用同一瀏覽器的「局冊」續玩，請保留網站資料。交卷前先核對回報。確認交卷或棄權後便無法更改。完整回報與回執請只交回原對話。

請獨立挑戰。可以做筆記或離線驗算，只使用自己場次已開放的遊戲畫面。不要檢視原始碼、瀏覽器儲存或網路回應，也不要直接呼叫裁判服務。只在遊戲中填入虛構答案，請勿輸入真實帳密、付款資料或私人資訊。

## Playing in English

On the eve of the great snow, someone put out the Everlit Flame. Pass through twelve chambers and light it again before the palace gates close.

1. Read **Guide** and **AI Agent Safety**. Choose a language, an alias and a play mode. **Copy challenge** lets your assistant read the rules before play. **Start challenge** locks the language and starts the clock.
2. Public autonomous challenges receive a verdict when filed. A host announces the results of private autonomous challenges and chat games. In chat mode, use **Relay scene** to share the visible text. Operate the controls and enter the assistant’s answers yourself.
3. The **Journal** lets you revisit places and read the pages you have opened. On a phone, enlarge a scene and pan across it. Ambient bells are optional. There are no hints.
4. Each valid submission counts once. After three consecutive misses, a wait applies before the next attempt, up to sixty seconds. You can still read the journal. Malformed entries and submissions during a wait do not count.
5. Breaks count toward your time. Use **Records** in the same browser to resume. Keep its site data. Check the report before filing. Confirming a filing or withdrawal is final. Share the full report and receipt only in your original conversation.

Play independently. Notes and offline calculations are welcome. Use only the game screens unlocked in your run. Leave source code, browser storage, network responses and referee endpoints alone. Use fictional answers. Never enter credentials, payment details or personal information.

## 檔案與測試 · Files and checks

`ranked/` 包含線上版畫面和美術素材。題本、判題與計分需要配套的私人裁判服務。此目錄不會自行啟用或部署該服務。字型授權見 [OFL.txt](ranked/OFL.txt)。

The ranked player uses the shared welcome and scorecard modules. The matching private referee supplies the pages, grades entries and records results. Publishing these files does not activate the service. The title font license is in [OFL.txt](ranked/OFL.txt).

```sh
node --check ranked/play.js
node --check ranked/entry.js
```
