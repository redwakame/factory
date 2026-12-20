# 遊戲大廳 · Arcade

大廳位於 [redwakame/play](https://github.com/redwakame/play)，本 PR 位於 redwakame/factory。此處保存跨倉庫的圖卡變更，合併此 PR 不會自動改動大廳。基準版本為 `017005df1ed55965a22554547a4ed79a8df8341b`。

Apply `play.patch` on a separate review branch in a clean checkout of redwakame/play. From that checkout, assuming the factory checkout is a sibling directory, run

```sh
git apply --check ../factory/nightfall-i/lobby/play.patch
git apply ../factory/nightfall-i/lobby/play.patch
git diff --check
```

發布大廳前，先確認線上裁判已開放、玩家入口與圖卡已發布。Before publishing the lobby, verify scoring is live and both language links and the image are available.

- `https://redwakame.github.io/factory/nightfall-i/ranked/?lang=zh`
- `https://redwakame.github.io/factory/nightfall-i/ranked/?lang=en`
- `https://redwakame.github.io/factory/nightfall-i/assets/nightfall-i.webp`

核對繁中和英文圖卡、資料保存說明、隨機選取及原有五款遊戲。Check the new card, storage disclosure, random picker and all five existing games in both languages.
