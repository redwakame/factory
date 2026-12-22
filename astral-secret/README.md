# 星圖讀心術 · Astral Secret

默選一幅星圖，四輪裡可以騙我一次。我能猜中你選了哪幅圖，還能指出你在哪一輪說了謊。

Choose a constellation in your mind. You can lie once in four rounds. Can the game find your constellation and catch the lie?

## 遊戲與大廳入口

- 分類建議為益智推理，可加上單人、數學魔術、短篇互動等標籤。
- 預計網址為 <https://redwakame.github.io/factory/astral-secret/>。繁中、英文可分別加上 `?lang=zh`、`?lang=en`。大廳縮圖為 [assets/cover.webp](./assets/cover.webp)（640 × 357）。
- 點左上角「遊戲大廳」回到 <https://play.muse-ai.cv/>。頁首可切換語言、靜音或查看玩法，說明視窗內也可以回大廳。
- 在心裡記住九幅圖中的一幅。四輪都選同一幅圖所在的組別，允許其中一輪故意選錯。點選整欄或按 A、B、C。第四輪後可查看謎底、票數和藏頭詩。
- Pick one constellation and keep it in mind for all four rounds. Tap its column or press A, B or C. You may choose the wrong column once. After the reveal, see the vote table or flip the map for an acrostic poem.
- 開始、選組、揭曉、翻到詩頁和查看票數時會響起短音。選組音只依輪次變化。靜音只在當前頁面生效，沒有背景音樂。
- Use the speaker button to mute effects on this page. Each round has its own chime, independent of the group you pick.

每對星圖恰好同組一次。即使說謊一次，正確圖案至少出現三次，其他圖案最多出現兩次。若換圖或說謊超過一次，遊戲仍會給出一個符合規則的推測，無法辨認違例。

## 資料與隱私

遊戲為純靜態 HTML、CSS、JavaScript、Canvas 與 SVG。所有圖形及資源都在此資料夾，無需建置、外部字型、伺服器程式、Cookie、分析工具或登入。除使用者主動點選大廳連結外，遊戲不主動連接外站。網站主機仍可能保有一般連線紀錄。

| localStorage 鍵名 | 用途與保留期間 |
| --- | --- |
| `astral-secret:v1:lang` | 手動切換時寫入 zh 或 en。網址參數優先，其次為已存偏好，最後為瀏覽器語言。 |
| `astral-secret:v1:round` | 未完成的四輪分組與已選欄位。重新整理後續玩，揭曉或重新開始時移除。 |

瀏覽器無法提供儲存空間時，進度僅留在當前分頁。若同時開了兩頁，另一頁已先更新進度，舊頁仍可繼續玩，但不再覆蓋新進度。無跨裝置同步。遊戲未註冊 Service Worker，不會接管其他路徑或清除其他遊戲的資料。

The game stores only your language preference and current game in this browser. A reveal or restart removes the current game. No tracking, account, backend or third-party game resources are used.

## 本機驗收

從倉庫根目錄啟動靜態伺服器並開啟 <http://127.0.0.1:8000/astral-secret/>。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

選用的驗證程式需要 Node.js、Playwright 1.48 以上與 Chromium。遊戲不載入驗證程式。如需指定本機瀏覽器，可設定環境變數 `CHROMIUM_PATH`。驗證命令在另一個終端執行。

```sh
node astral-secret/verify.cjs http://127.0.0.1:8000/astral-secret/ zh
node astral-secret/verify.cjs http://127.0.0.1:8000/astral-secret/ en
```

每種語言各跑 81 局，包含九幅圖各自全程誠實與八種單次說謊的選法。驗證由畫面讀取分組與謎底，並檢查是否有外部請求或瀏覽器錯誤。
