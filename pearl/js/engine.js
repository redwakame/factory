/* The browser game and the offline Node tests use the same draw and appraisal rules. */
(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.PearlEngine = engine;
})(globalThis, () => {
  'use strict';

  const KEY = 'pearlCrack:v1';
  const SITE = 'https://redwakame.github.io/factory/pearl/';
  const prices = Object.freeze({ shallow: 10, coral: 30, deep: 80, daily: 0, relief: 0, gift: 0 });
  const maxEnergy = 15;
  const refillMs = 10 * 60 * 1000;

  // Keep the first outstanding deadline. Background tabs and closed browsers
  // recover whole points and retain the elapsed fraction of the next one.
  function refreshEnergy(state, now = Date.now()) {
    if (state.energy === maxEnergy) {
      state.nextEnergyAt = null;
    } else if (!Number.isSafeInteger(state.nextEnergyAt) || state.nextEnergyAt <= 0) {
      state.nextEnergyAt = now + refillMs;
    } else if (now >= state.nextEnergyAt) {
      const earned = 1 + Math.floor((now - state.nextEnergyAt) / refillMs);
      state.energy = Math.min(maxEnergy, state.energy + earned);
      state.nextEnergyAt = state.energy === maxEnergy ? null : state.nextEnergyAt + earned * refillMs;
    }
  }

  // IDs are permanent. The album and procedural illustrations use the same order.
  const catalog = [
    ['乳白圓珠', 'Milky White', '潮間帶的滿月', 'Moon at Low Tide',
      '圓到連寄居蟹都想拿去打保齡球。', 'A hermit crab just asked to borrow it for bowling night.'],
    ['櫻花粉珠', 'Cherry Blossom', '藏起來的春天', 'Spring in a Shell',
      '一碰到光就臉紅，鑑定師也跟著害羞。', 'It blushed under the lamp. So did the appraiser.'],
    ['奶油杏珠', 'Apricot Cream', '珊瑚礁甜點師', 'Reef Pastry Chef',
      '色澤像剛烤好的布蕾，請把湯匙收起來。', 'That crème brûlée glow is real. Put the spoon down.'],
    ['海霧藍珠', 'Sea Mist', '晨霧領航員', 'Dawn Navigator',
      '裡頭那團薄霧，害小魚多繞了兩圈。', 'Two minnows took a wrong turn in that pale blue haze.'],
    ['薄荷綠珠', 'Seafoam Mint', '海風調飲師', 'Mint on the Rocks',
      '看一眼就涼快了，章魚還想再加冰。', 'Cool at first glance. The octopus still wants extra ice.'],
    ['香檳金珠', 'Champagne Gold', '海底派對王', 'Toast of the Reef',
      '氣泡全跑去開派對了，留下這顆金燦燦的證物。', 'The bubbles left for a party. Here’s the golden evidence.'],
    ['月牙白珠', 'Ivory Crescent', '月亮的書籤', 'The Moon’s Bookmark',
      '月亮大概看到一半睡著了，書籤還在海裡。', 'The moon fell asleep mid-chapter and left this in the sea.'],
    ['孔雀黑珠', 'Peacock Noir', '墨海孔雀', 'Midnight Peacock',
      '轉個角度，深黑裡就偷偷冒出藍綠色的尾羽。', 'Tilt it just so and teal feathers fan out of the dark.'],
    ['雙胞珠', 'Twin Pearls', '形影不離', 'Better Together',
      '兩顆一起長大，連鑑定費都想合算一份。', 'Born together, and still trying to split one appraisal fee.'],
    ['巴洛克異形珠', 'Baroque Pearl', '自由造型師', 'Free Spirit',
      '別人忙著長圓，這顆忙著雕自己。', 'While the others went round, this one took up sculpture.'],
    ['薔薇金珠', 'Rose Gold', '夕陽收藏家', 'Sunset Keeper',
      '有人把黃昏最漂亮的五分鐘封進去了。', 'Someone bottled the best five minutes of sunset.'],
    ['月光銀珠', 'Moonlit Silver', '深夜引路燈', 'Midnight Beacon',
      '這麼亮，附近的燈籠魚今晚可以放假了。', 'Bright enough to give the lanternfish a night off.'],
    ['深海紫珠', 'Abyssal Violet', '深海魔術師', 'Deep-Sea Illusionist',
      '紫得像海巫的墨水，連鑑定書都快染色了。', 'A purple so rich it nearly stained the certificate.'],
    ['珊瑚橘珠', 'Coral Glow', '暖流信差', 'Warm Current Courier',
      '暖得剛剛好，兩隻小丑魚已經搬來隔壁。', 'So cozy that two clownfish have already moved in next door.'],
    ['星塵藍珠', 'Stardust Blue', '流星捕手', 'Star Catcher',
      '撿到一小片星空，還附贈一顆沒許過願的流星。', 'A pocketful of sky, complete with one unused wish.'],
    ['跨年煙火珠', 'Midnight Fireworks', '倒數最後一秒', 'One Second to Midnight',
      '煙火開在水底，這下連螃蟹都看得到。', 'Fireworks below the waves. Even the crabs got front-row seats.'],
    ['雪夜霜晶珠', 'Frosted Snowflake', '不融化的冬夜', 'An Endless Snowfall',
      '這片雪花一路沉到海底，竟然忘了融化。', 'One snowflake made it all the way down and forgot to melt.'],
    ['紅金賀歲珠', 'Crimson Fortune', '招財小福星', 'Lucky Little Star',
      '紅包還沒拆，小金魚已經排好隊拜年了。', 'The goldfish lined up for lucky red envelopes before sunrise.'],
    ['極光傳說珠', 'Legendary Aurora', '極光追尋者', 'Aurora Chaser',
      '千分之一的相遇。今晚，整片極光只為你亮。', 'A one-in-a-thousand find. Tonight the northern lights are all yours.'],
    ['星雲皇冠珠', 'Nebula Crown', '星海加冕', 'Crowned by the Cosmos',
      '小小一頂皇冠，讓整座星系都成了你的珍藏。', 'One tiny crown, an entire galaxy in your collection.']
  ].map(([zh, en, zhTitle, enTitle, zhComment, enComment], id) => ({
    id, name: [zh, en], title: [zhTitle, enTitle], comment: [zhComment, enComment],
    tier: id < 7 ? 'common' : id < 15 ? 'rare' : id < 18 ? 'festive' : 'legend'
  }));

  function today(now = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
  }
  function validDay(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const d = new Date(day + 'T00:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().startsWith(day);
  }
  const dailySeed = day => 'pearlCrack:v1|daily|' + day;

  // The draw uses the same two small deterministic generators as the other games.
  function seeded(seed) {
    let n = 2166136261;
    for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return () => {
      n = (n + 0x6D2B79F5) >>> 0;
      let t = Math.imul(n ^ (n >>> 15), n | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Tickets per thousand. Ticket 0 is always Aurora. The other legendary
  // tickets are Nebula Crown. Festivals replace common tickets only.
  const rates = {
    shallow: { rare: 80, legend: 2 }, coral: { rare: 300, legend: 5 },
    deep: { rare: 600, legend: 20 }, daily: { rare: 400, legend: 5 },
    relief: { rare: 40, legend: 2 }, gift: { rare: 300, legend: 5 }
  };
  function season(kind, date) {
    if (kind === 'gift') return []; // A gift never changes when opened overseas or later.
    const md = date.slice(5);
    const ids = [];
    if (md >= '12-31' || md <= '01-03') ids.push(15);
    if (md >= '12-24' || md <= '01-06') ids.push(16);
    if (md >= '01-20' && md <= '02-20') ids.push(17);
    if (!ids.length && kind === 'daily' && md.endsWith('-15')) return [15, 16, 17];
    return ids;
  }
  function pool(kind, date) {
    const { rare, legend } = rates[kind];
    const ids = season(kind, date);
    const festive = ids.length ? (kind === 'daily' ? 250 : 80) : 0;
    return { rare, legend, festive, ids };
  }
  function odds(kind, date = today()) {
    if (!Object.hasOwn(prices, kind)) return null;
    const { rare, legend, festive } = pool(kind, date);
    return {
      common: (1000 - rare - legend - festive) / 1000,
      rare: rare / 1000, festive: festive / 1000, legend: legend / 1000
    };
  }

  const glossFactor = { B: 1, A: 1.15, S: 1.4, SS: 1.8 };
  const tierFactor = { common: 1, rare: 3.2, festive: 4, legend: 10 };
  // Scale only new, paid appraisals. Do not discount old finds or change
  // the guaranteed minimum of a rescue, the daily bonus or a shared gift.
  const market = { shallow: 0.36, coral: 0.64, deep: 1, daily: 1, relief: 1, gift: 1 };
  function appraise(id, mm, gloss, kind, appraisalVersion) {
    const rate = appraisalVersion === 2 ? market[kind] : 1;
    return Math.round((4 + mm * 1.65) * glossFactor[gloss] * tierFactor[catalog[id].tier] * rate);
  }
  function draw(kind, { date = today(), seed } = {}) {
    if (!Object.hasOwn(prices, kind) || !validDay(date)) return null;
    if (kind === 'gift' && !validSeed(seed)) return null;
    const rng = kind === 'daily' ? seeded(dailySeed(date))
      : seed == null ? Math.random : seeded('pearlCrack:v1|' + kind + '|' + seed);
    const { rare, legend, festive, ids } = pool(kind, date);
    const ticket = Math.floor(rng() * 1000);
    const id = ticket === 0 ? 18 : ticket < legend ? 19 :
      ticket < legend + rare ? 7 + Math.floor(rng() * 8) :
      ticket < legend + rare + festive ? ids[Math.floor(rng() * ids.length)] :
      Math.floor(rng() * 7);
    const min = kind === 'deep' ? 8 : kind === 'shallow' || kind === 'relief' ? 5 : 6;
    const mm = min + Math.floor(rng() * (min === 5 ? 51 : 81)) / 10;
    const light = rng();
    const gloss = light < 0.04 ? 'SS' : light < 0.20 ? 'S' : light < 0.55 ? 'A' : 'B';
    return { id, mm, gloss, value: appraise(id, mm, gloss, kind, 2), appraisalVersion: 2, sold: false, kind };
  }

  function initial() {
    return { coins: 120, energy: maxEnergy, nextEnergyAt: null,
      lang: 'zh-TW', muted: false, collection: {}, count: 0, daily: '', last: null };
  }
  function restorePearl(item) {
    if (!item || !Number.isInteger(item.id) || !catalog[item.id] ||
        !Number.isFinite(item.mm) || item.mm < 5 || item.mm > 16 ||
        !Object.hasOwn(glossFactor, item.gloss) || !Object.hasOwn(prices, item.kind) ||
        typeof item.gloss !== 'string' || typeof item.kind !== 'string') return null;
    const { id, mm, gloss, kind } = item;
    const appraisalVersion = item.appraisalVersion === 2 ? 2 : 1;
    return { id, mm, gloss, kind, sold: item.sold === true, appraisalVersion,
      value: appraise(id, mm, gloss, kind, appraisalVersion) };
  }
  function creditRescue(state, pearl) {
    if (pearl?.kind !== 'relief' || pearl.sold) return;
    state.coins += pearl.value;
    pearl.sold = true;
  }
  function restore(raw) {
    const s = initial();
    if (!raw || typeof raw !== 'object') return s;
    if (raw.lang === 'en') s.lang = 'en';
    s.muted = raw.muted === true;
    if (validDay(raw.daily)) s.daily = raw.daily;
    for (const key of ['coins', 'count']) {
      if (Number.isSafeInteger(raw[key]) && raw[key] >= 0) s[key] = raw[key];
    }
    if (Number.isInteger(raw.energy) && raw.energy >= 0 && raw.energy <= maxEnergy) {
      s.energy = raw.energy;
      s.nextEnergyAt = raw.nextEnergyAt;
      refreshEnergy(s);
    }
    for (const { id } of catalog) {
      const p = restorePearl(raw.collection?.[id]);
      if (p?.id === id) s.collection[id] = p;
    }
    s.last = restorePearl(raw.last);
    // Older saves could leave a free rescue unsold. Settle it once on restore.
    creditRescue(s, s.last);
    return s;
  }

  let memory = null;
  let memoryOnly = false;
  function load() {
    if (!memoryOnly) {
      try { memory = localStorage.getItem(KEY); } catch { memoryOnly = true; }
    }
    try { return restore(JSON.parse(memory)); } catch { return initial(); }
  }
  function save(state) {
    memory = JSON.stringify(restore(state));
    if (!memoryOnly) {
      try { localStorage.setItem(KEY, memory); } catch { memoryOnly = true; }
    }
  }
  function open(state, kind, options = {}) {
    if (!Object.hasOwn(prices, kind) || state.coins < prices[kind]) return null;
    if (kind === 'relief' && state.coins >= prices.shallow) return null;
    const date = options.date ?? today();
    if (kind === 'daily' && date <= state.daily) return null;
    const needsEnergy = kind !== 'gift' && kind !== 'daily';
    const now = Date.now();
    refreshEnergy(state, now);
    if (needsEnergy && !state.energy) return null;
    const pearl = draw(kind, { date, seed: options.seed });
    if (!pearl) return null;
    if (needsEnergy) {
      state.energy--;
      state.nextEnergyAt ??= now + refillMs;
    }
    if (kind === 'daily') state.daily = date;
    state.coins -= prices[kind];

    const best = state.collection[pearl.id];
    if (!best || pearl.value > best.value) state.collection[pearl.id] = { ...pearl };
    // Gifts are display pieces. Reopening an old link cannot mint coins or
    // overwrite a still-sellable pearl from the recipient's own session.
    if (kind !== 'gift') {
      state.count++;
      state.last = pearl;
      // Apply the rescue in the same operation as the draw, even if the
      // animation is skipped or the tab is closed before the result appears.
      creditRescue(state, pearl);
    }
    save(state);
    return pearl;
  }
  function sell(state) {
    const p = state.last;
    if (!p || p.sold || p.kind === 'gift') return false;
    state.coins += p.value;
    p.sold = true;
    save(state);
    return true;
  }

  const validSeed = s => typeof s === 'string' && /^[a-zA-Z0-9]{8,12}$/.test(s);
  const packageName = s => ['rose', 'gold', 'tide'].includes(s) ? s : 'tide';
  function newSeed() {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }
  const splitter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  function limitMessage(value) {
    // URLSearchParams turns unmatched surrogates into U+FFFD. Remove line
    // breaks and bidi overrides, but keep emoji joiners and variation marks.
    const plain = String(value ?? '').slice(0, 2048)
      .replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/gu, ' ')
      .replace(/[\ud800-\udfff]/gu, '\ufffd');
    let answer = '', length = 0;
    for (const unit of splitter ? splitter.segment(plain) : plain) {
      if (length++ === 40) break;
      answer += splitter ? unit.segment : unit;
    }
    return answer;
  }
  function giftURL({ seed = newSeed(), pkg, msg, lang } = {}) {
    const url = new URL(SITE);
    url.searchParams.set('gift', validSeed(seed) ? seed : newSeed());
    url.searchParams.set('pkg', packageName(pkg));
    url.searchParams.set('msg', limitMessage(msg));
    url.searchParams.set('lang', lang === 'en' ? 'en' : 'zh-TW');
    return url.href;
  }
  function parseGift(search) {
    if (typeof search !== 'string' || search.length > 24576) return null;
    const params = new URLSearchParams(search);
    const seed = params.get('gift');
    if (!validSeed(seed) || params.getAll('gift').length !== 1) return null;
    return { seed, pkg: packageName(params.get('pkg')), msg: limitMessage(params.get('msg')),
      lang: params.get('lang') === 'en' ? 'en' : 'zh-TW' };
  }

  return Object.freeze({ catalog, prices, maxEnergy, refillMs, refreshEnergy, odds, today, dailySeed, draw, load, save, open, sell,
    limitMessage, newSeed, giftURL, parseGift });
});
