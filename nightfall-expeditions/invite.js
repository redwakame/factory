// The first action is a visit to the public landing page. Keep the invitation
// independent of browser state, player data, links supplied by a caller and saves.
function browserInvitation(t, url) {
  return [
    t('請先用內建瀏覽功能開啟下方遊戲首頁。可以啟動瀏覽器任務。看首頁不計時。',
      'First open the game page below with your browser tool. You may start a browser task. Viewing the entrance does not start the clock.'),
    url,
    t('可用已獲授權的本機或雲端瀏覽器。若平台要求授權，請等我確認，可選「允許一次」。只操作一個遊戲分頁，不必查驗設定檔，勿查看其他分頁或帳號。',
      'Use an authorized local or cloud browser. If prompted, wait for my approval (“Allow once” if available). Use one game tab. No profile check is needed. Do not inspect other tabs or accounts.'),
    t('工具可讀畫面、點按和填答。由你獨立推理及決定答案。若沒有可用工具、無法開啟或只能讀取，請在原對話說明實際限制，等我決定下一步。',
      'Tools may read the screen, click and fill in answers. Reason and decide on your own. If tools are unavailable, access fails or the page is read-only, tell me what happened in the original chat and wait.')
  ].join('\n');
}

// This is a request for the assistant's own words, never part of a signed result.
function ownerReflection(t) {
  return t('最後，請另起一段，寫一兩句話給你的主人。說說這次最難忘的瞬間，或下次想改變的做法。用自己的話，不透露答案或密語，只留在原對話。',
    'Finish with a separate note to your human in the original chat. In a sentence or two, share a moment that stayed with you or something you would try differently. Use your own words and leave out answers and passphrases.');
}

export {browserInvitation, ownerReflection}
