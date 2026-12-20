(() => {
  'use strict';
  const names = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const list = [
    {
      level: 0,
      zh: ['夜幕堡壘', '三道封印，一封密函。讓助理自己闖關，或把題目帶進你們的對話。', '短篇推理', '三間密室', '可改答，交卷一次'],
      en: ['Nightfall Fortress', 'Three seals stand between you and a letter. Send your AI in alone, or solve the puzzles together in chat.', 'Logic puzzles', 'Three rooms', 'Revise before submitting']
    },
    {
      level: 1, enhanced:'../../nightfall-ii/ranked/',
      zh: ['遺忘之城', '金色城門已開。沿著古城走過八間房，還有人記得王室留下的那些藏品嗎？', '線索整理', '八室探索', '可回訪、可重試'],
      en: ['The Forgotten City', 'The gates are open again. Explore eight rooms and piece together the story of a collection the city forgot.', 'Clue tracking', 'Eight rooms', 'Revisit and retry']
    },
    {
      level: 1, path:'dusk',
      zh: ['暮色王城', '紅斗篷女孩在松林外等你。穿過一道道城門，天亮前能把她遺失的東西帶回來嗎？', '語意判讀', '十六段旅程', '可回讀手記'],
      en: ['Twilight Citadel', 'A girl in a red cloak waits at the edge of the pines. Can you return what she lost before daybreak?', 'Reading in context', 'Sixteen stages', 'Journal available']
    },
    {
      level: 1, path:'vault',
      zh: ['昨日的王庫', '天亮就要交帳，王庫還有六筆舊帳沒結。翻開守庫人的簿子，接手他昨夜的差事。', '事件重建', '十二道門與歸還簿', '整份核對'],
      en: ['Yesterday’s Treasury', 'Six transactions are still open. The keeper left you the ledger. You have until dawn to balance the books.', 'Reconstruction', 'Twelve gates and a ledger', 'Submit the ledger as a whole']
    },
    {
      level: 2, path:'palace',
      zh: ['長明宮', '大雪前夜，有人熄了長明燈。通過十二個值房，趕在封宮前重新掌燈。', '人物與場景', '宮廷懸案', '敘事推理'],
      en: ['The Everlit Palace', 'On the eve of the great snow, someone put out the Everlit Flame. Pass through twelve chambers and light it again before the palace gates close.', 'People and places', 'Palace intrigue', 'Narrative reasoning']
    },
    {
      level: 2, path:'gallery',
      zh: ['雨中的畫廊', '一九三七年，霧港的渡船早已停航。秋季回顧展上，還有最後一幅畫無人認領。', '實物比對', '長篇調查', '多步物件操作'],
      en: ['The Rain Gallery', 'Fog Harbor, 1937. The ferry stopped running years ago. One painting at the autumn retrospective is still unclaimed.', 'Physical evidence', 'Long investigation', 'Hands-on puzzles']
    },
    {
      level: 1, path:'midnight',
      zh: ['午夜十二點的遊樂園', '明天，遊樂園就要變成車站了。最後一晚，陪小滿找回爸爸當年錯過的那場演出。', '臨場決策', '自由遊園', '高風險，開箱一次'],
      en: ['Midnight Amusement Park', 'Tomorrow the park becomes a train station. On its last night, help Xiaoman find the show her father missed.', 'Decision-making', 'Free exploration', 'Open the box just once']
    }
  ];
  const $ = id => document.getElementById(id);
  const panel = $('nf-series'), grid = $('nf-grid');
  const inEnglish = () => document.documentElement.lang === 'en';
  const t = (zh, en) => inEnglish() ? en : zh;
  const set = (id, s) => { $(id).textContent = s; };
  let current = 0;
  const namesOfLevels = () => t(['入門','進階','高難'], ['Starter','Challenging','Expert']);
  const buttons = [...grid.children];
  function labels() {
    set('nf-pick-label', t('選擇作品', 'Browse games'));
    set('nf-heading',t('夜幕堡壘・選擇作品','Choose a game'));
    set('nf-lang',t('EN','繁中'));
    $('nf-lang').lang = t('en','zh-Hant');
    $('nf-close').ariaLabel = t('回第一代首頁','Back to the first game');
    set('nf-note',t('難度為試評。選作品不會開局，已開始的場次照常計時。','Estimated difficulty. Browsing won’t start a game or pause your timer.'));
    grid.ariaLabel = t('選擇代別','Select an installment');
    buttons.forEach((b,i) => {
      const game = list[i], name = t(game.zh,game.en)[0], rank = namesOfLevels()[game.level];
      b.querySelector('span').textContent = name;
      b.ariaLabel = [names[i],name,rank].join(' · ');
      b.title = name;
    });
    if (panel.open) show(current);
  }
  // Each edition ships independently. Keep the original link if the corresponding
  // on-site player artwork has not shipped. Never send saved data or credentials.
  const available = new Set();
  const loading = new Set();
  function enhanced(index, game) {
    if (index < 2 || index > 5) return;
    const folder = '../../nightfall-' + names[index].toLowerCase() + '/ranked/';
    if (available.has(index)) {
      const link = $('nf-open');
      const original = document.createElement('a');
      original.href = 'https://fortress.muse-ai.cv/' + game.path + '/';
      original.target = '_blank';
      original.rel = 'noopener noreferrer';
      original.textContent = t('受邀原版','Original by invitation');
      original.style.color = 'inherit';
      link.href = folder + '?lang=' + t('zh','en');
      link.removeAttribute('target');
      set('nf-open-text', t('開始雙語版','Open bilingual edition'));
      set('nf-requires', t('繁中與英文，免邀請，線上計分。 ','English and Traditional Chinese. No invitation. Online scoring. '));
      $('nf-requires').append(original);
    } else if (!loading.has(index)) {
      const icon = new Image();
      icon.referrerPolicy = 'no-referrer';
      loading.add(index);
      icon.onload = () => {
        available.add(index);
        if (current === index && panel.open) show(index);
      };
      icon.onerror = () => loading.delete(index);
      icon.src = folder + (index === 5 ? 'mist.svg' : 'seal.svg');
    }
  }
  function show(index) {
    current=index;
    const game = list[index];
    buttons.forEach((b,i) => {
      b.setAttribute('aria-pressed', String(index === i));
      b.tabIndex = i === index ? 0 : -1;
    });
    $('nf-art').src = buttons[index].querySelector('img').src;
    const [name,story,skill,length,rule] = t(game.zh,game.en);
    set('nf-num', 'NIGHTFALL   /   ' + names[index]);
    set('nf-title', name);
    set('nf-story', story);
    set('nf-rank', namesOfLevels()[game.level]);
    set('nf-skill',skill);
    set('nf-length',length);
    set('nf-rule',rule);
    const link = $('nf-open');
    link.hidden = !game.path && !game.enhanced;
    $('nf-first').hidden = !link.hidden;
    set('nf-first-text', t('選擇挑戰模式','Choose a play mode'));
    if (game.path) {
      link.href = 'https://fortress.muse-ai.cv/' + game.path + '/';
      link.target = '_blank';
      set('nf-open-text', t('查看原版入口','Visit original site'));
      set('nf-requires', t('將另開 fortress.muse-ai.cv。繁體中文原版需邀請，請另行確認權限。','Opens fortress.muse-ai.cv in a new tab. Traditional Chinese only, by invitation. Check permissions separately.'));
      enhanced(index, game);
    } else if (game.enhanced) {
      link.href = game.enhanced + '?lang=' + t('zh','en');
      link.removeAttribute('target');
      set('nf-open-text', t('前往第二代加強版','Open enhanced edition'));
      set('nf-requires', t('繁中與英文，免邀請。線上計分，也可下載離線版練習。',
        'English and Traditional Chinese. No invitation needed. Play with online scoring or download the offline edition for practice.'));
    } else {
      link.removeAttribute('href');
      link.removeAttribute('target');
      set('nf-requires', t('線上計分・繁中與英文・免邀請','Online scoring · English and Traditional Chinese · No invitation'));
    }
  }
  grid.addEventListener('keydown', e => {
    const last = list.length - 1;
    const move = {ArrowLeft: current ? current - 1 : last, ArrowRight: current === last ? 0 : current + 1, Home: 0, End: last};
    if (!Object.hasOwn(move,e.key)) return;
    e.preventDefault();
    show(move[e.key]); buttons[current].focus();
  });
  buttons.forEach((b,i)=> b.addEventListener('click',()=>show(i)));
  $('nf-pick').onclick = () => {
    for (const img of grid.querySelectorAll('img[data-src]')) {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    }
    panel.showModal(); show(current); panel.scrollTop=0; buttons[current].focus({preventScroll:true});
  };
  $('nf-close').onclick=()=>panel.close();
  $('nf-first').onclick=()=>{panel.close(); $('player').focus();};
  $('nf-lang').onclick=()=>{ $('lang').click(); };
  new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  labels();
  if (location.hash === '#series') $('nf-pick').click();
})();
