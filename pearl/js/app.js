(() => {
  'use strict';
  const E = window.PearlEngine, audio = window.PearlSound;
  const $ = id => document.getElementById(id);
  const site = 'https://redwakame.github.io/factory/pearl/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shells = ['shallow', 'coral', 'deep'];
  const packages = ['tide', 'rose', 'gold'];
  const words = {
    brand: ['秘蚌集珠', 'Pearl Crack'], lobby: ['返回遊戲大廳', 'Back to the arcade'],
    home: ['開蚌', 'Dive'], album: ['珠寶盒', 'Jewels'], gift: ['送禮', 'Send a gift'],
    coins: ['貝幣', 'coins'], mute: ['關閉音效', 'Mute sounds'], unmute: ['開啟音效', 'Enable sounds'],
    daily: ['今日潮汐蚌 · 免費', 'Daily shell · Free'], claimed: ['今日已領', 'Claimed today'],
    invitation: ['收到朋友送的神秘蚌', 'A mystery shell from a friend'],
    gesture: ['輕點或向上滑動撬開', 'Tap or swipe up to open'],
    shallow: ['淺海蚌', 'Shallows'], coral: ['珊瑚蚌', 'Coral'], deep: ['深海蚌', 'Deep sea'],
    energy: ['體力', 'Energy'], full: ['已滿', 'Full'], tired: ['體力用完了', 'Out of energy'],
    wait: ['等體力恢復再開蚌', 'Wait for energy to recharge'],
    tryDaily: ['還有今日免費蚌可領', 'Your free daily shell is ready'],
    low: ['入門', 'Starter'], risk: ['進階', 'Moderate risk'], rich: ['高風險', 'High stakes'],
    open: ['撬開蚌殼', 'Open shell'], working: ['蚌殼開啟中…', 'Opening…'],
    relief: ['免費開潮汐低保蚌', 'Open free rescue shell'], receive: ['打開禮物', 'Unwrap my gift'],
    previous: ['查看上次的珍珠', 'View my last pearl'],
    soldRecord: ['回顧已售出的珍珠', 'View sold pearl'],
    common: ['常見', 'Common'], rare: ['稀有', 'Rare'], festive: ['節慶限定', 'Festive'], legend: ['傳說', 'Legendary'],
    size: ['尺寸', 'Size'], gloss: ['光澤', 'Luster'], value: ['估價', 'Value'],
    sold: ['已售出', 'Sold'], sell: ['賣出', 'Sell'], next: ['再挑一顆', 'Dive again'],
    own: ['繼續玩自己的', 'Play on my own'], backGift: ['回送一顆', 'Send one back'],
    card: ['珍珠鑑定卡', 'Pearl card'], post: ['分享到 X', 'Post on X'],
    unlocked: ['首次收藏', 'New discovery'], kept: ['已收進珠寶盒', 'In your collection'],
    saved: ['貝幣已入帳。珍珠保留在圖鑑，不能再賣。', 'Coins credited. Your album keeps a copy that you can’t sell again.'],
    sale: ['下一次開蚌前可賣出，售出仍保留圖鑑。', 'Sell before your next dive. Your collection keeps a copy.'],
    rescued: ['低保蚌已自動換成貝幣，珍珠仍保留在圖鑑。', 'Your rescue pearl was sold automatically. It stays in your collection.'],
    paid: ['已入帳', 'Credited'],
    display: ['禮物珍珠已收藏，僅供珍藏。', 'A keepsake for your collection. Gifts can’t be sold.'],
    albumTitle: ['天鵝絨珠寶盒', 'My velvet jewel box'], albumCard: ['珠寶盒圖卡', 'Album card'],
    albumHelp: ['輕點珍珠查看鑑定卡。每種保留估價最高的一顆。', 'Tap a pearl for its appraisal. Each slot holds your most valuable find of that kind.'],
    sendTitle: ['送一顆神秘蚌', 'Send a mystery shell'],
    sendHint: ['選一條緞帶，讓朋友親手開蚌。免費送出。', 'Pick a ribbon and let a friend reveal the pearl. It’s free.'],
    tide: ['潮汐綠', 'Seafoam'], rose: ['玫瑰紅', 'Rose'], gold: ['香檳金', 'Gold'],
    message: ['給朋友的祝福', 'Your message'],
    privacy: ['祝福會寫在網址裡，請勿填寫私人資料。', 'Your message is part of the link. Leave out private details.'],
    link: ['禮物連結', 'Gift link'], copy: ['複製禮物連結', 'Copy gift link'], fresh: ['換一顆神秘蚌', 'Pick a new shell'],
    copied: ['連結已複製', 'Gift link copied'], newGift: ['已換一顆新蚌', 'New shell selected'],
    manual: ['請長按網址，選擇複製', 'Press and hold the link to copy it'],
    download: ['下載 PNG', 'Save PNG'], share: ['分享圖卡', 'Share image'],
    longPress: ['也可以長按圖片儲存。', 'You can also hold the image to save it.'],
    close: ['關閉', 'Close'], rules: ['玩法與機率', 'How to play & odds'],
    stamina: ['每次開一般蚌或低保蚌消耗 1 點體力。每 10 分鐘恢復 1 點，最多 15 點，離線也會恢復。賣珠不回體力。每日潮汐蚌和朋友的禮物不耗體力。', 'Regular and rescue shells cost 1 energy each. Recover 1 every 10 minutes, even offline, up to 15. Selling a pearl won’t restore energy. Daily shells and gifts cost no energy.'],
    earn: ['估價依蚌種、珍珠種類、大小和光澤而定，賣價可能低於開蚌費用。少於 10 貝幣可開低保蚌，珍珠自動換成貝幣。每日潮汐蚌在裝置當地午夜刷新。', 'Value depends on the shell, pearl type, size and luster. A pearl can sell for less than its shell cost. Below 10 coins, open a rescue shell to sell its pearl automatically. Your free daily shell resets at local midnight.'],
    chance: ['淺海、珊瑚、深海的稀有珠機率依序為 8%、30%、60%，傳說珠為 0.2%、0.5%、2%。每種蚌都有 0.1% 的機會出現極光傳說珠，已計入傳說機率。', 'Shallows, coral and deep sea shells have 8%, 30% and 60% odds of a rare pearl, and 0.2%, 0.5% and 2% odds of a legendary. Every shell has a 0.1% chance of an Aurora, included in the legendary odds.'],
    festivals: ['節慶珠在 12/24 至 1/6、1/20 至 2/20 出現，禮物蚌除外。錯過時，非節慶月份的 15 日也可以試試每日蚌。', 'Find festive pearls Dec 24–Jan 6 and Jan 20–Feb 20, except in gifts. Missed one? Try the daily shell on the 15th outside the festive windows.'],
    storage: ['進度只存在此瀏覽器。若無法儲存，重整後進度會消失。貝幣只供遊戲使用。', 'Progress stays in this browser. If storage is blocked, it lasts until you reload. Coins have no cash value.']
  };
  let state = E.load();
  const queryLang = new URLSearchParams(location.search).get('lang');
  let lang = ['zh-TW', 'en'].includes(queryLang) ? queryLang : state.lang;
  let incoming = E.parseGift(location.search);
  let kind = incoming ? 'gift' : 'shallow', selected = 'shallow';
  let current = null, discovered = false, view = 'play', opening = false;
  let pkg = 'tide', seed = E.newSeed(), file = null;
  let today = E.today();
  const en = () => lang === 'en';
  const local = pair => pair[en() ? 1 : 0];
  const t = key => local(words[key]);
  const text = (id, value) => { $(id).textContent = value; };
  const label = (id, key) => {
    $(id).setAttribute('aria-label', t(key));
    $(id).title = t(key);
  };
  const show = (id, on) => { $(id).hidden = !on; };
  const say = key => {
    clearTimeout(say.timer);
    text('notice', t(key));
    show('notice', true);
    say.timer = setTimeout(() => show('notice', false), 2600);
  };
  function sound(key) {
    audio.unlock();
    audio.play(key);
  }

  // Match the canvas resolution to the screen without resizing it every frame.
  function paint(canvas, opts) {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    Oyster.draw(ctx, {width, height, reduce: reduced.matches, ...opts});
  }

  let tick = 0, started = 0, frame = 0, splashed = false, onScreen = true;
  function animate(now) {
    if (view !== 'play' || document.hidden) return;
    let progress = current ? 1 : 0;
    if (opening) {
      progress = reduced.matches ? 1 : Math.min(1, Math.max(0, now - started) / 1150);
      if (progress >= .2 && !splashed) {
        splashed = true;
        audio.play('splash');
      }
      if (progress >= 1) {
        opening = false;
        audio.play(E.catalog[current.id].tier === 'legend' ? 'legend' : 'shine');
        render();
        if (document.activeElement === document.body) $('next').focus({preventScroll:true});
        return;
      }
    }
    if (opening || now - tick >= 50 || tick === 0) {
      paint($('sea'), {time: now / 1000, progress, pearl: current, kind, wrap: incoming?.pkg});
      tick = now;
    }
    if (opening || (!reduced.matches && onScreen)) frame = requestAnimationFrame(animate);
  }
  function repaint() {
    cancelAnimationFrame(frame);
    tick = 0;
    if (view === 'gift') paint($('parcel'), {kind: 'gift', wrap: pkg});
    else if (view === 'play') animate(performance.now());
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      repaint();
    }).observe($('sea'));
  }
  window.addEventListener('resize', repaint);
  reduced.addEventListener?.('change', repaint);

  // Tint one small painting to avoid generating three full-size textures at startup.
  shells.forEach(id => {
    const canvas = document.createElement('canvas');
    canvas.width = 180;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    if (id === 'shallow') {
      ctx.translate(-30, -33);
      Oyster.draw(ctx, {width:240, height:180, kind:id, reduce:true});
    } else {
      ctx.drawImage($('shallow').querySelector('canvas'), 0, 0);
    }
    const name = document.createElement('span');
    name.dataset.i = id;
    const cost = document.createElement('span');
    cost.className = 'cost';
    cost.textContent = E.prices[id];
    $(id).append(canvas, name, cost);
    $(id).onclick = () => {
      selected = id;
      sound('select');
      render();
    };
  });
  function resolveKind() {
    if (incoming) return 'gift';
    if (state.coins < E.prices.shallow) return 'relief';
    if (state.coins < E.prices[selected]) selected = 'shallow';
    return selected;
  }

  function start(which) {
    if (opening || current || view !== 'play') return;
    state = E.load();
    today = E.today();
    if (which !== 'daily' && which !== resolveKind()) return render();
    const previous = Object.keys(state.collection).length;
    const pearl = E.open(state, which, {date:today, seed:incoming?.seed});
    if (!pearl) return render();
    discovered = Object.keys(state.collection).length > previous;
    current = pearl;
    kind = which;
    opening = true;
    splashed = false;
    started = performance.now();
    sound('crack');
    render();
  }
  $('shell').onclick = $('open').onclick = () => start(kind);
  $('daily').onclick = () => start('daily');
  let finger;
  $('shell').onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || current) return;
    finger = {id:e.pointerId, x:e.clientX, y:e.clientY};
    $('shell').setPointerCapture(e.pointerId);
  };
  $('shell').onpointercancel = () => { finger = null; };
  $('shell').onpointerup = e => {
    if (e.pointerId !== finger?.id) return;
    const distance = Math.hypot(e.clientX - finger.x, e.clientY - finger.y);
    finger = null;
    if (distance >= 16) start(kind);
  };
  function dismissGift() {
    if (!incoming) return;
    incoming = null;
    const url = new URL(location.href);
    for (const param of ['gift','pkg','msg']) url.searchParams.delete(param);
    try { history.replaceState(null, '', url); } catch { /* Restricted file viewer. */ }
  }
  $('next').onclick = () => {
    dismissGift();
    current = null;
    navigate('play');
  };
  $('previous').onclick = () => {
    current = state.last;
    discovered = false;
    kind = current.kind;
    navigate('play');
  };
  $('sell').onclick = () => {
    const latest = E.load();
    if (current?.kind === 'gift' || latest.count !== state.count || !E.sell(latest)) {
      sync();
      return;
    }
    state = latest;
    current = state.last;
    sound('coin');
    render();
  };
  function post(id, message) {
    $(id).href = 'https://x.com/intent/post?text=' + encodeURIComponent(message + '\n' + site);
  }
  function result() {
    const gem = E.catalog[current.id];
    text('pearlName', local(gem.name));
    text('rarity', t(gem.tier) + '  ·  ' + t(discovered ? 'unlocked' : 'kept'));
    text('comment', local(gem.comment));
    text('mm', current.mm.toFixed(1) + ' mm');
    text('gloss', current.gloss);
    text('value', current.value);
    show('greeting', !!incoming?.msg);
    text('greeting', incoming?.msg || '');
    show('returnGift', !!incoming);
    show('sell', !incoming);
    $('sell').disabled = current.sold;
    const rescued = current.kind === 'relief';
    text('sell', rescued ? t('paid') + ' +' + current.value :
      current.sold ? t('sold') : t('sell') + ' +' + current.value);
    text('next', t(incoming ? 'own' : 'next'));
    text('saleHint', t(incoming ? 'display' : rescued ? 'rescued' : current.sold ? 'saved' : 'sale'));
    const size = $('mm').textContent, name = local(gem.name);
    post('xResult', en()
      ? 'I found ' + name + ' (' + size + ') in Pearl Crack! What’s hiding in your shell?'
      : '我在《秘蚌集珠》開出了 ' + size + ' 的' + name + '！你的蚌裡藏著什麼？');
  }

  function album(count) {
    text('progress', en() ? count + ' of 20 collected' : '已收藏 ' + count + ' / 20 種珍珠');
    $('bar').value = count;
    $('bar').setAttribute('aria-label', $('progress').textContent);
    post('xAlbum', en()
      ? 'My Pearl Crack collection is up to ' + count + '/20. Come dive with me!'
      : '我的《秘蚌集珠》珠寶盒已收藏 ' + count + '/20 種珍珠。一起來海底尋寶！');
    $('tray').replaceChildren();
    for (const tier of ['common', 'rare', 'festive', 'legend']) {
      const group = E.catalog.filter(g => g.tier === tier);
      const heading = document.createElement('h3');
      heading.textContent = t(tier) + '  ·  ' + group.filter(g => state.collection[g.id]).length + '/' + group.length;
      const grid = document.createElement('div');
      grid.className = 'grid';
      for (const gem of group) {
        const owned = state.collection[gem.id];
        const slot = document.createElement('button');
        const socket = document.createElement('span');
        socket.className = 'socket';
        slot.disabled = !owned;
        if (owned) {
          const c = document.createElement('canvas');
          c.width = c.height = 144;
          Gems.draw(c.getContext('2d'), gem.id, 72, 72, 54);
          socket.append(c);
          slot.onclick = () => preview(owned);
        } else {
          socket.textContent = '?';
        }
        slot.append(socket, local(gem.name));
        grid.append(slot);
      }
      $('tray').append(heading, grid);
    }
  }

  // Precompute the PNG file while the preview is open so sharing can start
  // directly inside the user's next tap, including on Safari.
  function preview(pearl) {
    const canvas = pearl ? PearlCards.certificate(pearl, lang) : PearlCards.collection(state, lang);
    const url = canvas.toDataURL('image/png');
    const filename = pearl ? 'pearl-appraisal.png' : 'pearl-collection.png';
    $('download').download = filename;
    $('download').href = $('picture').src = url;
    text('cardTitle', pearl ? local(E.catalog[pearl.id].name) : t('albumTitle'));
    $('picture').alt = $('cardTitle').textContent;
    file = null;
    show('share', false);
    if (navigator.share && navigator.canShare && window.File) {
      try {
        const data = atob(url.split(',')[1]);
        const bytes = Uint8Array.from(data, ch => ch.charCodeAt(0));
        file = new File([bytes], filename, {type:'image/png'});
        show('share', navigator.canShare({files:[file]}));
      } catch { /* The PNG stays available for download. */ }
    }
    $('preview').showModal();
  }
  $('share').onclick = async () => {
    try { await navigator.share({ files:[file] }); }
    catch (err) {
      if (err.name !== 'AbortError') show('share', false);
    }
  };
  $('certificate').onclick = () => preview(current);
  $('albumCard').onclick = () => preview(null);
  $('close').onclick = () => $('preview').close();
  $('preview').onclose = () => {
    $('picture').removeAttribute('src');
    $('download').removeAttribute('href');
    file = null;
  };

  const splitter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  function giftLink() {
    const msg = E.limitMessage($('message').value);
    if ($('message').value !== msg) $('message').value = msg;
    text('limit', Array.from(splitter ? splitter.segment(msg) : msg).length + ' / 40');
    $('giftLink').value = E.giftURL({seed, pkg, lang, msg});
  }
  $('message').oninput = e => { if (!e.isComposing) giftLink(); };
  $('message').oncompositionend = giftLink;
  $('giftLink').onclick = () => $('giftLink').select();
  $('copy').onclick = async () => {
    giftLink();
    try {
      await navigator.clipboard.writeText($('giftLink').value);
      say('copied');
    } catch {
      $('giftLink').focus();
      $('giftLink').select();
      $('giftLink').setSelectionRange(0, $('giftLink').value.length);
      say('manual');
    }
  };
  for (const id of packages) $(id).onclick = () => {
    pkg = id;
    sound('select');
    render();
  };
  $('fresh').onclick = () => {
    seed = E.newSeed();
    giftLink();
    say('newGift');
  };
  $('returnGift').onclick = () => {
    dismissGift();
    current = null;
    seed = E.newSeed();
    $('message').value = '';
    navigate('gift');
  };

  function settings() {
    document.documentElement.lang = lang;
    document.title = en() ? 'Pearl Crack' : '秘蚌集珠 · Pearl Crack';
    for (const node of document.querySelectorAll('[data-i]')) node.textContent = t(node.dataset.i);
    text('lang', en() ? '中' : 'EN');
    $('lang').setAttribute('aria-label', en() ? '繁體中文' : 'English');
    label('lobby', 'lobby');
    label('close', 'close');
    label('giftLink', 'link');
    label('mute', state.muted ? 'unmute' : 'mute');
    $('mute').setAttribute('aria-pressed', String(state.muted));
    $('waves').setAttribute('d', state.muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q6 7 0 14');
    audio.mute(state.muted);
  }
  function energyBar() {
    text('energyCount', state.energy + '/' + E.maxEnergy);
    $('energyFill').style.width = (100 * state.energy / E.maxEnergy) + '%';
    if (state.nextEnergyAt === null) return text('refill', t('full'));
    const seconds = Math.max(0, Math.ceil((state.nextEnergyAt - Date.now()) / 1000));
    const timer = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    text('refill', en() ? '+1 in ' + timer : timer + ' 後 +1');
  }
  function play() {
    E.refreshEnergy(state);
    const exhausted = !incoming && !current && !state.energy;
    show('energyStrip', !incoming);
    energyBar();
    const done = !!current && !opening;
    const free = state.daily < today;
    const relief = state.coins < E.prices.shallow;
    if (!current) kind = resolveKind();
    $('play').classList.toggle('revealed', done);
    $('play').classList.toggle('is-opening', opening);
    $('daily').hidden = !!incoming || done;
    show('toAlbum', done);
    text('toAlbum', t('album') + '  ' + Object.keys(state.collection).length + '/20');
    $('daily').disabled = !free || !!current;
    $('daily').querySelector('span').textContent = t(free ? 'daily' : 'claimed');
    show('invitation', !!incoming && !done);
    text('invitation', t('invitation'));
    show('choices', !incoming && !relief && !done);
    show('gesture', !current);
    text('gesture', t(exhausted ? (free ? 'tryDaily' : 'wait') : 'gesture'));
    show('previous', !incoming && !current && !!state.last);
    text('previous', t(state.last?.sold ? 'soldRecord' : 'previous'));
    $('open').disabled = $('shell').disabled = !!current || exhausted;
    const action = opening ? 'working' : exhausted ? 'tired' : incoming ? 'receive' : relief ? 'relief' : 'open';
    const actionLabel = action === 'open'
      ? t(action) + ' · ' + E.prices[kind] + (en() ? ' coins' : ' 貝幣') : t(action);
    const cost = !opening && !incoming && !exhausted ? (en() ? ' · 1 energy' : ' · 1 體力') : '';
    $('open').querySelector('span').textContent = actionLabel + cost;
    $('shell').setAttribute('aria-label', done ? local(E.catalog[current.id].name) : actionLabel + cost);
    for (const id of shells) {
      $(id).setAttribute('aria-pressed', String(id === selected));
      $(id).disabled = opening || E.prices[id] > state.coins;
    }
    const rates = E.odds(selected, today);
    const risk = t(['low', 'risk', 'rich'][shells.indexOf(selected)]);
    text('quality', risk + ' · ' + t('rare') + ' ' + Math.round(rates.rare * 100) + '%');
    show('result', done);
    if (done) result();
  }
  function render() {
    settings();
    text('coins', state.coins.toLocaleString('en-US'));
    const count = Object.keys(state.collection).length;
    text('count', count);
    for (const section of ['play','album','gift']) {
      show(section, view === section);
      const button = $((section === 'play' ? 'home' : section) + 'Nav');
      if (section === view) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
      button.disabled = opening;
    }
    if (view === 'play') play();
    if (view === 'album') album(count);
    if (view === 'gift') {
      for (const id of packages) $(id).setAttribute('aria-pressed', String(pkg === id));
      giftLink();
    }
    repaint();
  }

  function navigate(section) {
    if (opening) return;
    view = section;
    $('info').open = false;
    render();
    window.scrollTo(0, 0);
  }
  $('homeNav').onclick = () => {
    if (view === 'play' && current) $('next').click();
    else navigate('play');
  };
  $('toAlbum').onclick = $('albumNav').onclick = () => navigate('album');
  $('giftNav').onclick = () => navigate('gift');
  $('lang').onclick = () => {
    lang = en() ? 'zh-TW' : 'en';
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      try { history.replaceState(null, '', url); } catch { /* Offline viewer. */ }
    }
    state = E.load();
    state.lang = lang;
    E.save(state);
    render();
  };
  $('mute').onclick = () => {
    state = E.load();
    state.muted = !state.muted;
    E.save(state);
    settings();
    if (!state.muted) sound('select');
  };
  function sync() {
    state = E.load();
    today = E.today();
    if (current && !incoming) {
      current = state.last;
      if (current) kind = current.kind;
      else opening = false;
    }
    render();
  }
  window.addEventListener('storage', e => { if (e.key === 'pearlCrack:v1') sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  function updateClock() {
    if (document.hidden) return;
    if (today !== E.today() || (state.nextEnergyAt !== null && Date.now() >= state.nextEnergyAt)) {
      sync();
    } else if (view === 'play' && !incoming && state.energy < E.maxEnergy) {
      energyBar();
    }
  }
  window.addEventListener('focus', updateClock);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
  setInterval(updateClock, 1000);
  render();
})();
