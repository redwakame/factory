// Static prints, composed at export resolution with the same gems as the game.
window.PearlCards = (() => {
  'use strict';
  const gold = '#efd09a', ivory = '#fff6de', foam = '#b9e2e3';
  const serif = 'Georgia, "Songti TC", "Noto Serif CJK TC", serif';
  const sans = 'system-ui, "PingFang TC", sans-serif';
  const tau = Math.PI * 2;
  const tier = {
    common: ['常見', 'Common'], rare: ['稀有', 'Rare'],
    festive: ['節慶限定', 'Festive'], legend: ['傳說', 'Legendary']
  };

  function text(ctx, str, x, y, size, maxWidth, color = ivory, family = serif, weight = 700) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    const width = ctx.measureText(str).width;
    if (width > maxWidth) ctx.font = weight + ' ' + Math.floor(size * maxWidth / width) + 'px ' + family;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function stroke(ctx, color = gold, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
  }

  function star(ctx, x, y, r, color = gold) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(r * .09, -r * .09, r, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function flourish(ctx, x, y, width) {
    const gradient = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
    gradient.addColorStop(0, '#efd09a00');
    gradient.addColorStop(.5, gold);
    gradient.addColorStop(1, '#efd09a00');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - width / 2, y, width, 2);
    star(ctx, x, y, 14);
    for (const side of [-1, 1]) star(ctx, x + side * 32, y, 6);
  }

  function glow(ctx, x, y, size, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = g;
    ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
  }

  function stationery(height) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#041421';
    ctx.fillRect(0, 0, canvas.width, height);
    glow(ctx, 300, height * .17, 940, '#15586c');
    glow(ctx, 820, height * .84, 790, '#162d50');
    // A repeatable scatter of fine dust on velvet, independent of the game RNG.
    let seed = 133;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const fabric = document.createElement('canvas');
    fabric.width = fabric.height = 194;
    const thread = fabric.getContext('2d');
    for (let i = 0; i < 4700; i++) {
      thread.fillStyle = i % 2 ? '#78ddef0b' : '#00001a12';
      thread.fillRect(random() * 194, random() * 194, 1, 5);
    }
    ctx.fillStyle = ctx.createPattern(fabric, 'repeat');
    ctx.fillRect(0, 0, 1200, height);
    for (let i = 0; i < height * .32; i++) {
      const x = random() * 1200, y = random() * height;
      if (x > 200 && x < 1000 && y > height * .55) continue;
      circle(ctx, x, y, random() * 2.2 + .5);
      ctx.fillStyle = i % 3 ? '#d2fcff36' : '#ffdfac75';
      ctx.fill();
    }
    for (const d of [24, 34]) {
      const w = 1200 - d, h = height - d, a = 30;
      ctx.beginPath();
      ctx.moveTo(d, d + a);
      ctx.lineTo(d + a, d);
      ctx.lineTo(w - a, d);
      ctx.lineTo(w, d + a);
      ctx.lineTo(w, h - a);
      ctx.lineTo(w - a, h);
      ctx.lineTo(d + a, h);
      ctx.lineTo(d, h - a);
      ctx.closePath();
      stroke(ctx, d === 24 ? gold : '#d29e5c9c', d === 24 ? 3 : 1.4);
    }
    for (const x of [60, 1140]) for (const y of [60, height - 60]) star(ctx, x, y, 14);
    return ctx;
  }

  function showpiece(ctx, id, x, y, r) {
    glow(ctx, x, y, r * 2.05, '#5be1e977');
    circle(ctx, x, y, r * 1.25);
    stroke(ctx, '#e3bd71be', 2);
    circle(ctx, x, y, r * 1.32);
    stroke(ctx, '#e3bd7170', 1.6);
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 96; i++) {
      if (i % 12 === 0) star(ctx, 0, r * 1.32, r * (i % 24 ? .052 : .102));
      else {
        ctx.beginPath();
        ctx.moveTo(0, r * 1.35);
        ctx.lineTo(0, r * (i % 4 ? 1.37 : 1.4));
        stroke(ctx, '#d9bc7eab', 2.2);
      }
      ctx.rotate(tau / 96);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x, y + r * .94);
    ctx.scale(1, .16);
    glow(ctx, 0, 0, r * .93, '#061226d9');
    ctx.restore();
    Gems.draw(ctx, id, x, y, r);
    star(ctx, x + r * .82, y - r * .64, r * .115, ivory);
    star(ctx, x - r * .92, y + r * .47, r * .07, ivory);
  }

  function header(ctx, label) {
    ctx.textAlign = 'left';
    text(ctx, 'Pearl Crack', 90, 106, 47, 540, gold);
    ctx.textAlign = 'right';
    text(ctx, label, 1110, 106, 33, 550, foam, sans, 500);
    ctx.textAlign = 'center';
    flourish(ctx, 600, 163, 1100);
  }

  function footer(ctx) {
    text(ctx, 'redwakame.github.io/factory/pearl/', 600, 1414, 29, 1000, foam, sans, 500);
  }

  function certificate(pearl, lang) {
    const l = lang === 'en' ? 1 : 0;
    const data = PearlEngine.catalog[pearl.id];
    const ctx = stationery(1500);
    header(ctx, l ? 'Pearl appraisal' : '秘蚌集珠  ·  珍珠鑑定卡');
    showpiece(ctx, pearl.id, 600, 508, 216);
    text(ctx, data.name[l], 600, 905, 78, 990);
    text(ctx, tier[data.tier][l] + '  ·  ' + data.title[l], 600, 1000, 44, 965, gold);
    flourish(ctx, 600, 1070, 1040);
    const fields = [
      [l ? 'Size' : '尺寸', pearl.mm.toFixed(1) + ' mm'],
      [l ? 'Luster' : '光澤', pearl.gloss],
      [l ? 'Shell coins' : '貝幣估價', pearl.value.toLocaleString('en-US')]
    ];
    fields.forEach(([label, value], i) => {
      const x = 256 + i * 344;
      text(ctx, label, x, 1134, 36, 316, foam, sans, 500);
      text(ctx, value, x, 1207, 58, 300);
      if (i < 2) {
        ctx.fillStyle = '#dbb8767d';
        ctx.fillRect(x + 172, 1120, 2, 110);
      }
    });
    text(ctx, data.comment[l], 600, 1320, 38, 990, gold, serif, 500);
    footer(ctx);
    return ctx.canvas;
  }

  function collection(state, lang) {
    const l = lang === 'en' ? 1 : 0;
    const ctx = stationery(1500);
    const catalog = PearlEngine.catalog;
    const count = catalog.filter(gem => state.collection[gem.id]).length;
    header(ctx, l ? 'My collection' : '秘蚌集珠  ·  天鵝絨珠寶盒');
    text(ctx, (l ? 'Collected   ' : '已收藏   ') + count + ' / ' + catalog.length, 600, 237, 62, 990);
    catalog.forEach((gem, i) => {
      const x = 216 + i % 4 * 256, y = 392 + Math.floor(i / 4) * 212;
      const found = state.collection[gem.id];
      const well = ctx.createRadialGradient(x, y + 16, 12, x, y, 83);
      well.addColorStop(0, found ? '#116174' : '#052436');
      well.addColorStop(.9, '#031421');
      well.addColorStop(1, '#010a12');
      circle(ctx, x, y, 81);
      ctx.fillStyle = well;
      ctx.fill();
      stroke(ctx, found ? gold : '#9bbdc055', 2.5);
      circle(ctx, x, y, 86);
      stroke(ctx, found ? '#f6bf7544' : '#6abac225', 2);
      if (found) Gems.draw(ctx, gem.id, x, y, 65);
      else star(ctx, x, y, 20, '#81c6cd55');
      const label = found ? gem.name[l] : '№ ' + String(i + 1).padStart(2, '0');
      text(ctx, label, x, y + 106, 31, 236, found ? ivory : '#8cb6c3', sans, 500);
    });
    footer(ctx);
    return ctx.canvas;
  }

  function og() {
    const ctx = stationery(630);
    const x = 331;
    showpiece(ctx, 18, 855, 314, 177);
    for (const [id, cx, cy, r] of [[1, 646, 459, 70], [3, 1069, 179, 56], [7, 1010, 493, 65]]) {
      Gems.draw(ctx, id, cx, cy, r);
    }
    flourish(ctx, x, 119, 340);
    text(ctx, '秘 蚌 集 珠', x, 228, 100, 476);
    text(ctx, 'Pearl Crack', x, 341, 82, 468, gold);
    text(ctx, '撬開一顆蚌，遇見你的珍珠。', x, 452, 35, 470, ivory, sans, 500);
    text(ctx, 'Open a shell. Find your pearl.', x, 508, 31, 476, foam, sans, 500);
    return ctx.canvas;
  }

  return {certificate, collection, og};
})();
