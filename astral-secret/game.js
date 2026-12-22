(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const field = $('.field');
  const actions = $('.actions');
  const rules = $('#rules');
  const { images, wheel } = StarArt;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const letters = ['A', 'B', 'C'];
  const numbers = ['一', '二', '三', '四'];
  const storage = { lang: 'astral-secret:v1:lang', round: 'astral-secret:v1:round' };

  const copy = {
    zh: {
      title: '星圖讀心術',
      lobby: '遊戲大廳',
      nav: '遊戲選單',
      language: 'English',
      help: '玩法',
      close: '知道了',
      restart: '重新開始',
      replay: '再玩一次',
      back: '回到謎底',
      poem: '翻到星圖背面',
      secret: '怎麼猜的？',
      names: ['紙鶴', '彎月', '燈塔', '帆船', '狐狸', '兔子', '流星', '弓箭', '紙牌'],
      choose: '默選一幅星圖，記住它的名字。接下來四輪，你可以騙我一次。',
      start: '記好了，開始',
      question: '你的星圖在哪一組？',
      hint: '點選星圖所在的組別。四輪最多說一次謊。',
      allTrue: '你一次也沒騙我。',
      discovery: '謎底揭曉',
      reverse: '星圖的背面',
      first: '把每一行的第一個字連起來讀。',
      mechanism: '推理過程',
      table: '所選組別中的星圖',
      name: '星圖',
      sum: '合計',
      yes: '出現',
      no: '未出現',
      proof: '任兩幅圖只會同組一次。就算你騙我一次，其他圖也最多出現兩次。',
      privacy: '只有語言偏好與未完成的這一局會留在這個瀏覽器。揭曉或重新開始時，這一局的紀錄就會清除。',
      steps: [
        '在心裡選一幅星圖，記住名字。四輪都想著同一幅圖。',
        '每輪選它所在的那一組。點選整欄，或按 A、B、C 鍵。',
        '你可以故意選錯一次，也可以四輪都說實話。選錯兩次以上，推理就會失準。',
        '第四輪後揭曉星圖和說謊的輪次。記得翻到星圖背面看看。',
      ],
      verses: [
        '我把祕密折成紙鶴，',
        '要牠躲到彎月背後。',
        '看，燈塔閉上了眼，',
        '看，帆船也轉過身。',
        '你問狐狸，牠裝睡，',
        '有隻兔子卻豎起耳朵。',
        '多嘴的流星偏要畫支箭。',
        '厲害啊，連鶴尾都指得準，',
        '害我只好把整片星空重新洗牌。',
      ],
    },
    en: {
      title: 'Astral Secret',
      lobby: 'Lobby',
      nav: 'Game menu',
      language: '繁中',
      help: 'How to play',
      close: 'Got it',
      restart: 'Start over',
      replay: 'Play again',
      back: 'Back to reveal',
      poem: 'Flip the star map',
      secret: 'How it works',
      names: ['Crane', 'Moon', 'Lighthouse', 'Sailboat', 'Fox', 'Rabbit', 'Meteor', 'Bow', 'Deck'],
      choose: 'Memorize one constellation. You can lie once in four rounds.',
      start: 'I’m ready',
      question: 'Which group is it in?',
      hint: 'Pick the column with your constellation. You may lie once in the whole game.',
      allTrue: 'You told the truth every time.',
      discovery: 'The reveal',
      reverse: 'Behind the stars',
      first: 'Read the first letter of each line from top to bottom.',
      mechanism: 'The secret',
      table: 'Constellations in the groups you chose',
      name: 'Star map',
      sum: 'Total',
      yes: 'Present',
      no: 'Absent',
      proof:
        'Each pair meets just once. Even with one lie, no other constellation can appear more than twice.',
      privacy:
        'Only your language preference and unfinished game stay in this browser. A reveal or restart clears the game.',
      steps: [
        'Choose a constellation in your mind. Keep the same one for all four rounds.',
        'Pick the group that contains it. Tap a column or press A, B or C.',
        'You can lie once or tell the truth every time. Two or more lies will break the trick.',
        'After four rounds, see your constellation and when you lied. Flip the star map for a surprise.',
      ],
      verses: [
        'Softly I fold a secret into a crane.',
        'The moon tucks it out of sight.',
        'A lighthouse shuts its eye.',
        'Round swings a little sail.',
        'Little Fox pretends to sleep.',
        'In the grass, two ears prick up.',
        'Gossip streaks across the sky.',
        'How neatly an arrow finds the tail!',
        'Time to shuffle the stars again.',
      ],
    },
  };

  // Every pair appears together exactly once, even after shuffling.
  const groups = [
    [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
    ],
    [
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
    ],
    [
      [0, 4, 8],
      [1, 5, 6],
      [2, 3, 7],
    ],
    [
      [0, 5, 7],
      [1, 3, 8],
      [2, 4, 6],
    ],
  ];

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function deal() {
    const ids = shuffle(images.map((_, i) => i));
    return shuffle(groups.map((round) => shuffle(round.map((col) => shuffle(col.map((i) => ids[i]))))));
  }

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      /* The game can also run entirely in memory. */
    }
  }

  function validGame(data) {
    if (
      !data ||
      !Array.isArray(data.picks) ||
      data.picks.length > 3 ||
      data.picks.some((pick) => ![0, 1, 2].includes(pick)) ||
      !Array.isArray(data.deck) ||
      data.deck.length !== 4
    )
      return false;
    const pairs = new Set();
    for (const round of data.deck) {
      if (
        !Array.isArray(round) ||
        round.length !== 3 ||
        round.some((col) => !Array.isArray(col) || col.length !== 3) ||
        round.flat().some((n) => !Number.isInteger(n) || n < 0 || n > 8) ||
        new Set(round.flat()).size !== 9
      )
        return false;
      for (const col of round) {
        for (const a of col) for (const b of col) if (a < b) pairs.add(a * 10 + b);
      }
    }
    return pairs.size === 36;
  }

  // Only replace the exact round this tab last loaded or saved. If another
  // tab advanced or restarted, this tab can still finish its game in memory.
  let savedRound = null;

  function resume() {
    const raw = read(storage.round);
    if (raw === null) return;
    try {
      const data = JSON.parse(raw);
      if (validGame(data)) {
        savedRound = raw;
        deck = data.deck;
        picks = data.picks;
        stage = 'play';
        return;
      }
    } catch {
      /* Discard only our own malformed round. */
    }
    if (read(storage.round) === raw) write(storage.round, null);
  }

  function locale(value) {
    const prefix = value?.toLowerCase().split('-')[0];
    if (prefix === 'en' || prefix === 'zh') return prefix;
  }

  const query = new URLSearchParams(location.search);
  let lang =
    locale(query.get('lang')) ||
    locale(read(storage.lang)) ||
    (locale(navigator.language) === 'zh' ? 'zh' : 'en');
  let stage = 'start',
    deck = [],
    picks = [];
  let readyAt = 0,
    t,
    zh;

  function setLanguage() {
    zh = lang === 'zh';
    t = copy[lang];
    document.documentElement.lang = zh ? 'zh-Hant' : 'en';
    document.title = t.title + ' · ' + copy[zh ? 'en' : 'zh'].title;
    $('#sound').setAttribute('aria-label', zh ? '遊戲音效' : 'Sound effects');
    $('nav').setAttribute('aria-label', t.nav);
    $('h1').textContent = t.title;
    $('#language').lang = zh ? 'en' : 'zh-Hant';
    $('#language').textContent = t.language;
    for (const el of document.querySelectorAll('[data-label]')) el.textContent = t[el.dataset.label];
    $('#steps').innerHTML = t.steps.map((s) => '<li>' + s + '</li>').join('');
  }

  function transition(next) {
    if (stage === 'play' || next === 'play') {
      if (read(storage.round) === savedRound) {
        savedRound = next === 'play' ? JSON.stringify({ deck, picks }) : null;
        write(storage.round, savedRound);
      } else {
        // Stay detached until this game ends, even if our choices later match.
        savedRound = next === 'play' ? undefined : null;
      }
    }
    stage = next;
    render(true);
  }

  function reset() {
    StarChimes.reset();
    deck = [];
    picks = [];
    transition('start');
  }

  let lastTap;
  function answer(column, event) {
    if (stage !== 'play' || performance.now() < readyAt) return;
    lastTap = event?.detail ? { x: event.clientX, y: event.clientY, until: performance.now() + 300 } : null;
    StarChimes.pick(picks.length);
    picks.push(column);
    if (picks.length === 4) StarChimes.reveal();
    transition(picks.length === 4 ? 'reveal' : 'play');
  }

  function result() {
    // Even with one false answer the chosen symbol receives 3 or 4 votes.
    // Each other symbol can get at most one honest vote and one false vote.
    const hits = images.map((_, i) => picks.map((col, k) => deck[k][col].includes(i)));
    const score = hits.map((row) => row.filter(Boolean).length);
    const n = score.findIndex((x) => x >= 3);
    return { n, lie: hits[n].indexOf(false), hits, score };
  }

  function heading(label, title, hint = '') {
    $('.mast .ornament span').textContent = label;
    $('main h2').textContent = title;
    $('#hint').textContent = hint;
    $('#hint').hidden = !hint;
    $('[role=status]').textContent = [label, title, hint].join(' ');
  }

  function action(label, handler, primary = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = primary ? 'primary' : 'secondary';
    btn.textContent = label;
    btn.addEventListener('click', (event) => {
      // A double tap can land on a new control that replaced the chosen group.
      if (event.detail && lastTap && performance.now() < lastTap.until &&
          Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 32) return;
      handler();
    });
    actions.append(btn);
    return btn;
  }

  function symbol(i) {
    return (
      '<span class="symbol" data-n="' +
      i +
      '">' +
      images[i] +
      '<span class="caption">' +
      t.names[i] +
      '</span></span>'
    );
  }

  function opening() {
    heading(zh ? 'Astral Secret' : 'A mind-reading game', t.title, t.choose);
    field.innerHTML = '<div class="atlas">' + images.map((_, i) => symbol(i)).join('') + '</div>';
    const start = action(
      t.start,
      () => {
        StarChimes.start();
        deck = deal();
        transition('play');
      },
      true,
    );
    start.id = 'start';
  }

  function play() {
    const round = picks.length;
    heading(zh ? '第 ' + (round + 1) + ' 輪 / 共 4 輪' : 'Round ' + (round + 1) + ' / 4', t.question, t.hint);
    for (const [j, col] of deck[round].entries()) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'choice';
      card.innerHTML = '<span class="letter">' + letters[j] + '</span>' + col.map(symbol).join('');
      const names = col.map((i) => t.names[i]).join(zh ? '、' : ', ');
      card.setAttribute('aria-label', (zh ? letters[j] + ' 組，' : 'Group ' + letters[j] + ', ') + names);
      card.addEventListener('click', (e) => answer(j, e));
      field.append(card);
    }
    action(t.restart, reset);
  }

  function reveal() {
    const { n, lie } = result();
    const name = t.names[n];
    let truth = t.allTrue;
    let proof = zh ? '你選的每一組都有' + name + '。' : 'The ' + name + ' was in all four groups you picked.';
    if (lie >= 0) {
      const selected = letters[picks[lie]];
      const correct = letters[deck[lie].findIndex((col) => col.includes(n))];
      truth = zh ? '第' + numbers[lie] + '輪，你騙了我。' : 'You lied in round ' + (lie + 1) + '.';
      proof = zh
        ? '你選了 ' + selected + ' 組，' + name + '其實在 ' + correct + ' 組。'
        : 'You picked ' + selected + ', but the ' + name + ' was in ' + correct + '.';
    }
    heading(t.discovery, zh ? '你選的是「' + name + '」' : 'You chose the ' + name);
    field.innerHTML =
      '<div class="fortune"><div class="seal">' +
      wheel() +
      images[n] +
      '<div class="burst" aria-hidden="true"></div></div><p class="truth">' +
      truth +
      '</p><p class="evidence">' +
      proof +
      '</p></div>';
    $('[role=status]').textContent += ' ' + truth + ' ' + proof;
    if (reduceMotion.matches) return;
    const burst = $('.burst');
    for (let i = 0; i < 65; i++) {
      const dot = document.createElement('i');
      const angle = Math.random() * Math.PI * 2;
      const radius = 50 + Math.random() * 175;
      dot.style.setProperty('--x', Math.cos(angle) * radius + 'px');
      dot.style.setProperty('--y', Math.sin(angle) * radius + 'px');
      dot.style.animationDelay = Math.random() * 0.27 + 's';
      burst.append(dot);
    }
  }

  function poem() {
    heading('Astral Secret', t.reverse, t.first);
    field.innerHTML =
      '<div class="poem">' +
      t.verses
        .map(
          (line, i) =>
            images[i] +
            '<div class="verse"><b style="--wait:' +
            (0.8 + i * 0.16) +
            's">' +
            line[0] +
            '</b>' +
            line.slice(1) +
            '</div>',
        )
        .join('') +
      '</div>';
  }

  function secret() {
    const { n, hits, score } = result();
    const title = zh
      ? '只有' + t.names[n] + '出現了' + numbers[score[n] - 1] + '次'
      : 'The ' + t.names[n] + ' appeared ' + score[n] + ' times';
    heading(t.mechanism, title);
    const head = numbers
      .map((v, i) => '<th scope="col">' + (zh ? '第' + v + '輪' : 'R' + (i + 1)) + '</th>')
      .join('');
    const rows = t.names
      .map((name, i) => {
        const cells = hits[i]
          .map((seen) =>
            seen
              ? '<td aria-label="' + t.yes + '">✓</td>'
              : '<td class="faint" aria-label="' + t.no + '">·</td>',
          )
          .join('');
        return (
          '<tr class="' +
          (i === n ? 'picked' : '') +
          '"><th scope="row">' +
          name +
          '</th>' +
          cells +
          '<td>' +
          score[i] +
          '</td></tr>'
        );
      })
      .join('');
    field.innerHTML =
      '<table aria-label="' +
      t.table +
      '"><thead><tr><th scope="col">' +
      t.name +
      '</th>' +
      head +
      '<th scope="col">' +
      t.sum +
      '</th></tr></thead><tbody>' +
      rows +
      '</tbody></table><p class="reason">' +
      t.proof +
      '</p>';
  }

  function render(animate) {
    const previous = new Map(
      Array.from(field.querySelectorAll('.symbol'), (el) => [el.dataset.n, el.getBoundingClientRect()]),
    );
    const hasFocus =
      $('main').contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    document.body.dataset.stage = stage;
    field.replaceChildren();
    actions.replaceChildren();
    const screens = { start: opening, play, reveal, poem, secret };
    screens[stage]();
    if (picks.length === 4) {
      if (stage !== 'poem') action(t.poem, () => { StarChimes.poem(); transition('poem'); }, stage === 'reveal');
      if (stage !== 'secret') action(t.secret, () => { StarChimes.votes(); transition('secret'); });
      if (stage !== 'reveal') action(t.back, () => transition('reveal'));
      action(t.replay, reset, stage !== 'reveal');
    }

    if (animate && stage === 'play') {
      readyAt = performance.now() + 300;
      if (!reduceMotion.matches && previous.size && field.animate) {
        const moves = Array.from(field.querySelectorAll('.symbol'), (el) => {
          const from = previous.get(el.dataset.n);
          const to = el.getBoundingClientRect();
          return {
            el,
            x: from.left - to.left + (from.width - to.width) / 2,
            y: from.top - to.top + (from.height - to.height) / 2,
          };
        });
        for (const { el, x, y } of moves) {
          el.animate(
            [
              { transform: 'translate(' + x + 'px,' + y + 'px)' },
              { opacity: 0.28, offset: 0.44 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' },
          );
        }
      }
    }
    if (hasFocus) $('main h2').focus({ preventScroll: true });
  }

  $('#language').addEventListener('click', () => {
    lang = zh ? 'en' : 'zh';
    write(storage.lang, lang);
    if (query.has('lang')) {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try {
        history.replaceState(null, '', url);
      } catch {
        /* Local file restrictions */
      }
    }
    setLanguage();
    render(false);
  });

  $('#help').addEventListener('click', () => rules.showModal());
  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || rules.open) return;
    const index = letters.indexOf(event.key.toUpperCase());
    if (index >= 0) answer(index);
  });

  resume();
  setLanguage();
  render(false);
})();
