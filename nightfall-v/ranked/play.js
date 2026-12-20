// The journal and the book reader share a single view of the current run.
const games = new WeakMap();
const asset = src => new URL(src, import.meta.url).href;
const number = n => String(n).padStart(2, '0');
const paths = {
  gate: 'M12 2Q7 8 2 6l2.5 3h15L22 6q-5 2-10-4ZM5 9v10m14-10v10M3 19h18M2 22h20M9 19v-7h6v7',
  book: 'M3 4h5q3 0 4 2 1-2 4-2h5v15h-6q-2 0-3 2-1-2-3-2H3ZM12 6v15M6 8h3m6 0h3m-12 3h3m6 0h3',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  cross: 'm5 5 14 14M5 19 19 5',
  arrow: 'M2 12h32m-7-6 7 6-7 6M14 12l4-2 4 2-4 2Z',
  seal: 'm12 2 8 6v13H4V8Zm0 6 4 4-4 4-4-4Z',
  left: 'm14.5 5-7 7 7 7',
  right: 'm9.5 5 7 7-7 7',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink: 'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
  snow: 'M14 1v26M11 4l3 3 3-3m-6 20 3-3 3 3M3 7l22 14M3.5 11.5l4.1-1-1-4.1m14.8 15.2-1-4.1 4.1-1M3 21 25 7M6.6 21.6l1-4.1-4.1-1m21-5-4.1-1 1-4.1',
  filigree: 'M1 13h149l6-4h5l6 4-6 4h-5l-6-4m201 0H202l-6-4h-5l-6 4 6 4h5l6-4M112 10h26l6 6h6m90-6h-26l-6 6h-6M164 13l12-12 12 12-12 12Zm12-5 2 4 4 1-4 1-2 4-2-4-4-1 4-1Z'
};
function icon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', paths[kind]);
  svg.append(path);
  svg.setAttribute('viewBox', '0 0 ' + ({ arrow: '36 24', snow: '28 28', filigree: '352 26' }[kind] || '24 24'));
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add(kind);
  return svg;
}
function create(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
const div = cls => create('div', '', cls);
const p = (text, cls) => create('p', text, cls);
function status(text = '', cls = 'error') {
  const el = p(text, cls);
  el.setAttribute('role', 'status');
  return el;
}
function picture(src, title, cls) {
  const img = create('img', '', cls);
  img.alt = title;
  img.src = asset(src);
  img.draggable = false;
  return img;
}
function button(label, fn, cls = 'text', symbol) {
  const b = create('button', label, cls);
  b.type = 'button';
  if (symbol) b.prepend(icon(symbol));
  b.onclick = fn;
  return b;
}
function rename(b, label, symbol) {
  b.title = label;
  b.setAttribute('aria-label', label);
  b.replaceChildren(icon(symbol));
}
function iconButton(label, fn, symbol) {
  const b = button('', fn, 'icon');
  rename(b, label, symbol);
  return b;
}

function palace(root, lang, id) {
  const t = (zh, en) => lang === 'en' ? en : zh;
  let run, send, now, clock, busy = false, visited = 0, sheet = null;
  const wrap = div('palace'), winter = div('winter'), snowfall = div('snowfall');
  wrap.lang = t('zh-Hant', 'en');
  winter.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 44; i++) {
    const flake = create('i');
    const period = 10 + Math.random() * 17;
    flake.style.left = Math.random() * 105 + '%';
    flake.style.animationDuration = period + 's';
    flake.style.animationDelay = -Math.random() * period + 's';
    snowfall.append(flake);
  }
  winter.append(snowfall);
  const bar = create('header'), title = div('brand'), nav = create('nav');
  const game = div('stage'), modal = create('dialog'), cap = div('cap');
  const heading = create('h2'), pane = div('inside');
  heading.id = 'palace-dialog-heading';
  modal.setAttribute('aria-labelledby', heading.id);
  game.tabIndex = -1;
  const close = iconButton(t('關閉', 'Close'), closeModal, 'cross');
  cap.append(heading, close);
  modal.append(cap, pane);
  modal.oncancel = e => { if (busy) e.preventDefault(); };
  modal.onclose = () => { if (!modal.open) pane.replaceChildren(); };
  modal.onclick = e => {
    if (e.target !== modal) return;
    const { left, right, top, bottom } = modal.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) closeModal();
  };
  function closeModal() {
    if (busy) return;
    modal.close();
    pane.replaceChildren();
  }
  function show(label, cls = '') {
    heading.textContent = label;
    modal.className = cls;
    pane.replaceChildren();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    close.focus({ preventScroll: true });
  }
  function replace(name, node) {
    clearInterval(clock);
    if (modal.open) closeModal();
    wrap.dataset.view = name;
    game.replaceChildren(node);
    game.focus({ preventScroll: true });
    if (wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({ block: 'start' });
  }

  // Optional ambient bells, synthesized only after a user gesture.
  let sound, ambience;
  const soundOn = t('開啟環境音', 'Turn on ambient sound');
  const soundOff = t('關閉環境音', 'Turn off ambient sound');
  const lifecycle = new MutationObserver(() => {
    if (!root.isConnected || root.hidden) {
      if (root.hidden && run) forget(run.level);
      stop();
      games.delete(root);
    }
  });
  lifecycle.observe(root, { attributes: true, attributeFilter: ['hidden'] });
  if (root.parentElement) lifecycle.observe(root.parentElement, { childList: true });
  function tone(hz, at, length, gain) {
    if (sound?.state !== 'running') return;
    const source = sound.createOscillator(), volume = sound.createGain();
    source.frequency.value = hz;
    source.connect(volume).connect(sound.destination);
    volume.gain.setValueAtTime(.0001, at);
    volume.gain.exponentialRampToValueAtTime(gain, at + .12);
    volume.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.start(at);
    source.stop(at + length + .1);
  }
  function chime() {
    if (sound) [440, 659.26, 880].forEach((f, i) => tone(f, sound.currentTime + i * .24, 2, .025));
  }
  function stop() {
    lifecycle.disconnect();
    clearInterval(ambience);
    clearInterval(clock);
    if (sound) sound.close().catch(() => {});
    sound = null;
    if (modal.open) modal.close();
    wrap.remove();
  }
  function play() {
    if (!wrap.isConnected) return stop();
    if (document.hidden || !sound) return;
    const at = sound.currentTime;
    [220, 329.63, 440, 493.88, 659.26, 440, 293.66, 246.94].forEach((f, i) => {
      tone(f, at + i * 2, 5, .015);
      tone(f * 2.01, at + i * 2 + .04, 3, .004);
    });
  }
  const audio = iconButton(soundOn, async () => {
    const on = audio.getAttribute('aria-pressed') !== 'true';
    audio.disabled = true;
    try {
      if (on) {
        sound ??= new (window.AudioContext || window.webkitAudioContext)();
        await sound.resume();
        play();
        ambience = setInterval(play, 16000);
      } else {
        clearInterval(ambience);
        await sound.suspend();
      }
      audio.setAttribute('aria-pressed', String(on));
      rename(audio, on ? soundOff : soundOn, on ? 'sound' : 'mute');
    } catch {
      show(t('環境音', 'Ambient sound'));
      pane.append(p(t('目前的瀏覽器無法播放環境音，你仍可繼續遊戲。',
        'This browser cannot play the bells. You can keep playing.')));
    } finally { audio.disabled = false; }
  }, 'mute');
  audio.setAttribute('aria-pressed', 'false');
  const journalLabel = t('行記', 'Journal');
  const journalButton = button(journalLabel, journal, 'journal-button', 'book');
  journalButton.setAttribute('aria-haspopup', 'dialog');
  title.append(picture('seal.svg', ''), t('長明宮', 'The Everlit Palace'));
  nav.setAttribute('aria-label', t('宮中選單', 'Palace menu'));
  nav.append(journalButton, audio);
  bar.append(title, nav);
  wrap.append(winter, bar, game, modal);

  async function request(cmd, values, error) {
    if (busy) return;
    busy = true;
    close.disabled = true;
    wrap.setAttribute('aria-busy', 'true');
    const { level, challenge } = run;
    try {
      const next = await send({ cmd, level, challenge, values });
      if (cmd === 'submit' && next?.level > level) forget(level);
    } catch (e) {
      error.textContent = e?.status === 422
        ? t('請檢查欄位及格式。此筆不計次。', 'Check the fields and format. This entry did not count.')
        : t('未能確認結果，請從局冊重讀原局。', 'Could not confirm the result. Reopen this run in Records.');
    } finally {
      busy = false;
      close.disabled = false;
      wrap.removeAttribute('aria-busy');
    }
  }

  function roomButton(i, label, style = 'quiet', symbol = 'gate') {
    const place = run.places[i];
    const b = button(label ?? place.name, () => scene(i), style, symbol);
    b.dataset.scene = place.id;
    return b;
  }
  function pageButton(i, label, style = 'primary') {
    const b = button(label, () => puzzle(i), style);
    b.dataset.puzzle = i;
    return b;
  }
  function currentButton(label) {
    const b = pageButton(run.level, label ?? (run.level < 12
      ? t('進入值房', 'Enter the chamber') : t('翻開題頁', 'Open the page')));
    b.append(icon('arrow'));
    return b;
  }
  function walkButton() {
    const b = button(t('出宮', 'Leave the palace'), walk);
    b.dataset.walk = '';
    return b;
  }
  function journal() {
    if (busy) return;
    show(t('宮中行記', 'Palace journal'), 'journal');
    const rooms = div('places'), pages = div('pages');
    run.places.forEach((place, i) => {
      const b = roomButton(i);
      if (i === visited && wrap.dataset.view === 'scene') b.setAttribute('aria-current', 'location');
      rooms.append(b);
    });
    run.pages.forEach((page, i) => {
      const b = pageButton(i, page.title, 'page');
      b.prepend(create('span', number(i + 1)));
      b.append(create('small', i < run.level ? t('已通過', 'Cleared') : t('作答中', 'Current')), icon('right'));
      if (i === sheet) b.setAttribute('aria-current', 'page');
      pages.append(b);
    });
    const line = div('line');
    line.append(create('h3', t('曾到之處', 'Places visited')));
    if (run.walk) {
      const b = walkButton();
      if (wrap.dataset.view === 'walk') b.setAttribute('aria-current', 'location');
      line.append(b);
    }
    pane.append(p([run.player, id].filter(Boolean).join(' · '), 'sub'), line, rooms,
      create('h3', t('宮中題頁', 'Pages')), pages);
  }
  function inspect(place, prop) {
    if (busy) return;
    show(prop.label, 'detail');
    const info = status(t('讀取中…', 'Reading…'), 'sub');
    pane.append(info);
    request('look', [place.id, prop.id], info);
  }
  function hotspot(place, prop, mirror = false) {
    const b = button('', () => inspect(place, prop), 'spot');
    const x = mirror ? 100 - prop.x : prop.x;
    const side = prop.id === 'lamp' ? t('左側', 'Left ') : t('右側', 'Right ');
    if (!mirror) b.dataset.look = prop.id;
    b.style.left = x + '%';
    b.style.top = prop.y + '%';
    b.setAttribute('aria-label', (mirror ? side : '') + prop.label);
    b.setAttribute('aria-haspopup', 'dialog');
    const name = create('span', prop.label);
    if (x < 20) name.className = 'near-left';
    if (x > 80) name.className = 'near-right';
    name.setAttribute('aria-hidden', 'true');
    b.append(name);
    return b;
  }
  function scene(i, loop = false) {
    if (busy || !run.places[i]) return;
    visited = i;
    sheet = null;
    const place = run.places[i], view = create('section', '', 'scene'), frame = div('frame');
    const art = create('figure');
    art.dataset.art = place.id;
    art.append(picture(place.art, place.name));
    for (const prop of place.props) {
      art.append(hotspot(place, prop));
      if (place.id === 'gate' && ['lamp', 'lion'].includes(prop.id)) art.append(hotspot(place, prop, true));
    }
    frame.append(art);
    const footer = div('caption'), description = div('words'), sceneTitle = div('scene-title');
    sceneTitle.append(create('h1', place.name));
    if (run.walk) sceneTitle.append(walkButton());
    const enlarge = t('放大畫面', 'Enlarge scene');
    const zoom = iconButton(enlarge, () => {
      const on = frame.classList.toggle('zoomed');
      rename(zoom, on ? t('縮小畫面', 'Fit scene') : enlarge, on ? 'shrink' : 'expand');
      zoom.setAttribute('aria-pressed', String(on));
      frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
    }, 'expand');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.classList.add('zoom');
    sceneTitle.append(zoom);
    if (loop) description.append(status(t('一陣風雪撲面。再睜眼時，你又回到了原處。',
      'A gust of snow blinds you. When you open your eyes, you are back where you began.'), 'notice'));
    description.append(sceneTitle, p(place.description, 'story'));
    const actions = div('actions');
    if (run.places.length > 1) {
      const steps = div('steps');
      for (const d of [-1, 1]) {
        const n = (i + d + run.places.length) % run.places.length;
        const step = roomButton(n, '', 'icon', d === 1 ? 'right' : 'left');
        step.title = (d === 1 ? t('下一處　', 'Next place · ') : t('上一處　', 'Previous place · ')) + run.places[n].name;
        step.setAttribute('aria-label', step.title);
        if (d === 1) steps.append(create('span', number(i + 1) + ' / ' + number(run.places.length)));
        steps.append(step);
      }
      actions.append(steps);
    }
    actions.append(currentButton());
    footer.append(description, actions);
    view.append(frame, footer);
    replace('scene', view);
  }

  const backLabel = t('回到作答', 'Back to the question');
  function back() {
    return roomButton(visited, t('返回', 'Back to ') + run.places[visited].name, 'text', 'left');
  }
  // Leaving the street view never changes the traveller's location.
  function walk() {
    if (busy || !run.walk) return;
    sheet = null;
    const view = create('section', '', 'walk'), top = div('line');
    top.append(back(), currentButton(backLabel));
    const place = run.walk, card = div('street'), roads = div('roads'), error = status();
    function roadButton(road) {
      const reset = road === '@';
      const b = reset ? button(t('回到城門', 'Return to the gate'), null, 'text', 'gate') : button(road, null, 'road');
      b.dataset.road = road;
      b.onclick = async () => {
        if (busy) return;
        error.textContent = '';
        b.disabled = true;
        await request('walk', [road], error);
        b.disabled = false;
      };
      return b;
    }
    for (const road of place.roads) roads.append(roadButton(road));
    card.append(create('h1', place.name), icon('filigree'), p(place.story, 'story'), roads, error, roadButton('@'));
    view.append(top, card);
    replace('walk', view);
  }

  // Drafts follow the player between the page, journal and scene, in this tab.
  const draftKey = slot => 'nightfall-v.draft.' + id + '.' + slot;
  let draft;
  function forget(slot) {
    draft = undefined;
    try { sessionStorage.removeItem(draftKey(slot)); } catch {}
  }
  function entry(page, slot, message) {
    const form = create('form'), fields = div('fields'), error = status(message);
    const submit = button(page.action || t('送出答案', 'Submit'), null, 'primary', 'seal');
    const info = p('', 'sub');
    if (!draft) {
      try { draft = JSON.parse(sessionStorage.getItem(draftKey(slot))); } catch {}
    }
    form.autocomplete = 'off';
    submit.type = 'submit';
    submit.dataset.submit = '';
    const inputs = page.fields.map((field, i) => {
      const label = create('label', field.label);
      const input = create(field.free ? 'input' : 'select');
      input.name = 'entry' + i;
      input.dataset.option = i;
      input.required = true;
      if (field.free) {
        input.type = 'text';
        input.maxLength = 80;
        input.autocomplete = 'off';
        input.autocapitalize = 'off';
        input.spellcheck = false;
        input.value = draft?.[i] || '';
      } else {
        input.append(new Option(t('請選擇', 'Choose…'), ''));
        for (const option of field.options) input.append(new Option(option, option));
        if (field.options.includes(draft?.[i])) input.value = draft[i];
      }
      label.append(input);
      if (!field.free && field.options.some(value => value.length >= 16)) {
        // Native selects can clip longer names on phones.
        const readback = create('span', '', 'readback');
        readback.setAttribute('aria-hidden', 'true');
        const refresh = () => {
          readback.classList.remove('wrapped');
          readback.textContent = input.value;
          if (readback.scrollWidth > readback.clientWidth) readback.classList.add('wrapped');
        };
        input.addEventListener('change', refresh);
        label.append(readback);
        new ResizeObserver(refresh).observe(input);
      }
      fields.append(label);
      return input;
    });
    form.oninput = () => {
      draft = inputs.map(x => x.value);
      try { sessionStorage.setItem(draftKey(slot), JSON.stringify(draft)); } catch {}
    };
    function tick() {
      const seconds = Math.ceil((run.until - now()) / 1000);
      submit.disabled = busy || seconds > 0;
      info.textContent = seconds > 0
        ? t('等候 ' + seconds + ' 秒後可再試。', 'Try again in ' + seconds + ' s.')
        : run.tries ? t('本關已送出 ' + run.tries + ' 次', 'Attempts on this page · ' + run.tries) : '';
      if (seconds <= 0 || !form.isConnected) clearInterval(clock);
    }
    form.append(fields, error, submit, info);
    form.onsubmit = async e => {
      e.preventDefault();
      if (busy || submit.disabled || slot !== run.level) return;
      error.textContent = '';
      const values = inputs.map(x => x.type === 'text' ? x.value.trim() : x.value);
      if (values.includes('')) {
        error.textContent = t('請先填寫答案。', 'Fill in your answer first.');
        inputs[values.indexOf('')].focus();
        return;
      }
      submit.disabled = true;
      await request('submit', values, error);
      if (form.isConnected) tick();
    };
    // The form is attached by puzzle() before the interval's first tick.
    if (run.until > now()) clock = setInterval(tick, 250);
    queueMicrotask(tick);
    return form;
  }

  function puzzle(i, message = '') {
    if (busy || !run.pages[i] || i > run.level) return;
    sheet = i;
    const page = run.pages[i];
    const view = div('reader'), top = div('line');
    top.append(back(), i === run.level ? p(run.player, 'sub') : currentButton(backLabel));
    const layout = div('spread'), article = create('article'), aside = create('aside');
    const chapter = (i < 12 ? t('值房　', 'Chamber ') : t('章節　', 'Chapter ')) + number(i + 1);
    article.append(create('div', chapter, 'eyebrow'), create('h1', page.title), p(page.story, 'story'));
    if (page.art) article.append(picture(page.art, page.artText || '', 'chapter-art'));
    for (const block of page.blocks) {
      const section = create('section', '', 'block');
      const label = create('h2', block.label);
      label.prepend(icon('snow'));
      section.append(label);
      for (const line of block.lines) section.append(p(line));
      article.append(section);
    }
    const panel = div('panel');
    panel.append(create('h2', page.question));
    const line = div('line');
    line.append(back());
    if (run.walk) line.append(walkButton());
    line.append(button(journalLabel, journal, 'text', 'book'));
    aside.append(panel, line);
    layout.append(article, aside);
    view.append(top, layout);
    replace('puzzle', view);
    if (i === run.level) {
      panel.append(entry(page, i, message));
      if (message) panel.querySelector('.error').scrollIntoView({ block: 'center' });
    } else {
      for (const field of page.fields) {
        panel.append(create('h3', field.label));
        if (!field.free) panel.append(p(field.options.join(t('　/　', ' / ')), 'sub'));
      }
      if (page.record) panel.append(p(page.record, 'record'));
      panel.append(currentButton(backLabel));
    }
  }

  function update(view, dispatch, note, serverNowMs) {
    const before = run, anchor = performance.now();
    now = () => serverNowMs + performance.now() - anchor;
    run = view;
    send = dispatch;
    busy = false;
    close.disabled = false;
    if (!root.contains(wrap)) root.replaceChildren(wrap);
    if (note?.detail && before?.level === run.level) {
      const detail = note.detail;
      show(detail.title, 'detail');
      if (detail.art) pane.append(picture(detail.art, detail.title));
      pane.append(p(detail.body, 'story'));
    } else if (note?.moved) {
      walk();
    } else if (note?.loop) {
      scene(0, true);
    } else if (note?.miss || note?.wait) {
      puzzle(run.level, note.wait
        ? t('請稍候再試。這次不計入作答次數。', 'Wait a moment before trying again. This entry did not count.')
        : t('門扉依舊緊閉。', 'The door remains shut.'));
    } else {
      if (before && before.level < run.level) {
        forget(before.level);
        chime();
      }
      scene(run.places.length - 1);
    }
  }
  return { id, lang, update, stop };
}

export function render(root, view, send, lang, note, serverNowMs = Date.now()) {
  let game = games.get(root);
  if (!view?.places?.length) {
    game?.stop();
    games.delete(root);
    return;
  }
  if (!game || game.id !== view.id || game.lang !== lang) {
    game?.stop();
    game = palace(root, lang, view.id);
    games.set(root, game);
  }
  game.update(view, send, note, serverNowMs);
}
