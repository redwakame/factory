// All constellations are drawn locally. Each entry gives the palette,
// outline, inner lines, facets and locations of luminous stars.
const StarArt = (() => {
  'use strict';
  const sky = document.querySelector('.sky');
  const get = (selector) => sky.querySelector(selector);
  // prettier-ignore
  const glyphs = [
   ['ice','M5 15L36 30 50 23 60 29 81 10 71 40 48 62 31 45 21 31ZM56 38L79 23 88 25 96 34 84 30 71 40',
   'M5 15L44 43 36 30 31 45 44 43 48 62 56 38 50 23 36 30M44 43L60 29M81 10L56 38 71 40M79 23L84 30',
   'M5 15L44 43 31 45ZM44 43L56 38 48 62ZM56 38L81 10 60 29ZM71 40L84 30 79 23Z',
   [[5,15],[36,30],[50,23],[60,29],[81,10],[71,40],[48,62],[31,45],[44,43],[79,23],[96,34]]],
   ['gold','M62 6A30 30 0 1 0 80 49A26.1 26.1 0 0 1 62 6Z',
   'M62 6L37 18 21 35 45 45 37 18 27 52 45 45 52 65 62 52 71 58 80 49M37 18L46 28 21 35M27 52L52 65M45 45L62 52',
   'M37 18L21 35 45 45ZM27 52L45 45 52 65ZM45 45L62 52 52 65Z',
   [[62,6],[37,18],[21,35],[27,52],[45,45],[52,65],[71,58],[80,49],[67,27,5.7],[82,13],[78,37]]],
   ['rose','M22 63L35 58 43 27H57L65 58 78 63 52 65ZM38 27V23H62V27ZM41 23V15H59V23ZM37 15L50 5 63 15Z',
   'M41 35L59 33 38 47 61 43 35 58 65 58 38 47M50 15V23M47 58V51H53V58M40 18L7 10M40 21L7 28M60 18L93 10M60 21L93 28',
   'M37 15L50 5 50 15ZM41 35L59 33 38 47ZM38 47L61 43 35 58ZM40 18L7 10 7 28 40 21ZM60 18L93 10 93 28 60 21Z',
   [[22,63],[35,58],[43,27],[57,27],[65,58],[78,63],[38,23],[62,23],[50,5],[50,19,4.5],[38,47],[61,43],[7,28],[93,10]]],
   ['ice','M46 6V49H13ZM52 17L83 49H52ZM7 53H92L75 64H26ZM47 6L66 10 47 15Z',
   'M46 6L35 35 13 49 46 37 32 24 35 35 46 49M52 17L63 41 83 49M63 41L52 49M26 64L41 53 55 64 75 53 75 64',
   'M46 6L35 35 13 49ZM35 35L46 49 46 37ZM52 17L63 41 52 49ZM26 64L55 64 41 53ZM75 53L92 53 75 64Z',
   [[46,6],[46,49],[13,49],[52,17],[83,49],[7,53],[92,53],[75,64],[26,64],[35,35],[63,41],[55,64],[66,10]]],
   ['rose','M17 6L40 21 50 19 60 21 83 6 77 36 86 43 64 52 50 65 36 52 14 43 23 36Z',
   'M17 6L33 33 40 21 50 53 60 21 67 33 83 6M23 36L33 33 50 59 67 33 77 36M14 43L33 33 36 52 50 59 64 52 67 33 86 43M50 19V53L44 56 56 56 50 53M31 38L40 42M69 38L60 42',
   'M17 6L33 33 23 36ZM83 6L67 33 77 36ZM40 21L50 53 60 21ZM14 43L36 52 33 33ZM86 43L67 33 64 52ZM36 52L50 59 64 52 50 65Z',
   [[17,6],[40,21],[50,19],[60,21],[83,6],[77,36],[86,43],[50,63],[14,43],[23,36],[33,33],[67,33],[37,41],[63,41]]],
   ['plum','M30 35L22 19 21 6 28 5 39 18 44 31 53 29 64 16 80 11 78 20 64 31 63 38 75 51 65 62 46 66 27 59 24 46Z',
   'M21 6L34 24 30 35 44 31 34 24 39 18M53 29L63 38 72 22 80 11M53 29L72 22 64 31M30 35L41 45 24 46 46 66 41 45 53 29M41 45L60 46 63 38M60 46L75 51 54 55 41 45M54 55L65 62M54 55L46 66',
   'M21 6L34 24 30 35ZM53 29L72 22 63 38ZM30 35L41 45 53 29ZM24 46L41 45 46 66ZM60 46L75 51 54 55Z',
   [[21,6],[28,5],[39,18],[44,31],[53,29],[80,11],[78,20],[63,38],[75,51],[65,62],[46,66],[27,59],[24,46],[30,35],[42,45],[60,46]]],
   ['gold','M34 20L41 35 58 37 45 49 48 65 34 57 19 65 22 49 10 37 27 35Z',
   'M34 20V44L58 37M34 44L48 65M34 44L19 65M34 44L10 37M41 35L90 7M50 36L87 19M50 48L79 32M30 24L61 5M20 29L40 15',
   'M34 20L41 35 34 44ZM34 44L58 37 45 49ZM34 44L48 65 34 57ZM34 44L19 65 22 49ZM34 44L10 37 27 35Z',
   [[34,20],[41,35],[58,37],[45,49],[48,65],[34,57],[19,65],[22,49],[10,37],[27,35],[34,44,4.6],[90,7],[87,19],[79,32],[61,5]]],
   ['rose','M21 10Q51 2 63 25Q81 40 73 65L68 52 59 34 42 22ZM15 61L81 8 72 25 71 16 59 15 81 8M21 10L31 48 73 65M30 49L16 50 8 58 19 58 18 67 27 60Z',
   'M21 10L49 13 42 22 63 25 59 34 73 41 68 52M62 16L71 16 73 23',
   'M21 10L49 13 42 22ZM42 22L63 25 59 34ZM59 34L73 41 68 52ZM81 8L59 15 71 16ZM30 49L16 50 8 58Z',
   [[21,10],[49,13],[42,22],[63,25],[59,34],[73,41],[73,65],[31,48],[81,8],[72,25],[59,15],[8,58],[18,67]]],
   ['plum','M32 62L9 20 39 6 45 18 48 6 83 14 71 64 51 59 36 65ZM36 65L48 6M45 18L36 65M18 35L35 16 41 26',
   'M61 19L65 32 74 38 63 40 55 51 54 38 46 33 57 30ZM61 19L59 35 74 38M59 35L55 51M59 35L46 33M15 22L26 17M68 58L61 56M28 54L40 38',
   'M9 20L39 6 18 35ZM18 35L40 38 32 62ZM61 19L65 32 59 35ZM59 35L74 38 55 51ZM59 35L46 33 57 30Z',
   [[32,62],[9,20],[39,6],[45,18],[48,6],[83,14],[71,64],[36,65],[61,19],[74,38],[55,51],[46,33],[59,35,4.7]]]
  ];
  function art(n) {
    const [color, line, mesh, facets, points] = glyphs[n];
    let svg =
      '<svg aria-hidden="true" class="art" style="color:var(--' +
      color +
      ')" viewBox="0 0 100 72" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">';
    svg +=
      '<path d="' +
      line +
      '" fill="currentColor" fill-opacity=".08" stroke-width="1.15"/><path d="' +
      facets +
      '" fill="currentColor" fill-opacity=".23" stroke="none"/><path d="' +
      mesh +
      '" opacity=".78" stroke-width=".68"/>';
    points.forEach(([x, y, r], k) => {
      let a = r || (k % 4 === 0 ? 3.6 : 1.75);
      svg +=
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ')" stroke="none"><circle r="' +
        a +
        '" fill="currentColor" opacity=".15"/><circle r="' +
        (a > 2 ? 1.4 : 1.06) +
        '" fill="var(--paper)"/>';
      if (a > 2)
        svg +=
          '<path d="M0 -1L.16 -.16 1 0 .16 .16 0 1 -.16 .16 -1 0 -.16 -.16Z" transform="scale(' +
          a +
          ')" fill="var(--paper)"/>';
      svg += '</g>';
    });
    return svg + '</svg>';
  }
  function prng(seed) {
    let v = seed;
    return () => {
      v = (Math.imul(1664525, v) + 1013904223) >>> 0;
      return v / 4294967296;
    };
  }
  function scenery() {
    const cv = get('canvas'),
      ctx = cv.getContext('2d'),
      w = cv.clientWidth,
      h = cv.clientHeight;
    if (!ctx || !w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4500000 / (w * h)));
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.scale(dpr, dpr);
    const probe = document.createElement('span');
    sky.append(probe);
    const pal = {};
    for (let key of ['ink', 'mist', 'gold', 'rose', 'ice', 'plum', 'abyss', 'deep', 'sea', 'dusk']) {
      probe.style.color = 'var(--' + key + ')';
      pal[key] = getComputedStyle(probe).color;
    }
    probe.remove();
    const rand = prng(617),
      tau = 2 * Math.PI;
    function glow(x, y, a, b, c, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(a, b);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, pal[c]);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.globalAlpha = alpha;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    [
      [0, 'abyss'],
      [0.38, 'deep'],
      [0.8, 'deep'],
      [0.985, 'sea'],
    ].forEach(([p, k]) => grad.addColorStop(p, pal[k]));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    glow(w * 0.88, h * 0.14, w * 0.47, h * 0.6, 'dusk', 0.6);
    glow(w * 0.08, h * 0.72, w * 0.58, h * 0.59, 'sea', 0.38);
    glow(w * 0.52, h * 0.968, w * 0.64, h * 0.14, 'plum', 0.55);
    glow(w * 0.52, h * 0.977, w * 0.47, h * 0.075, 'rose', 0.95);
    const river = (x) => h * (0.81 - (0.64 * x) / w + 0.05 * Math.sin((x / w) * 6));
    for (let k = 0; k < 230; k++) {
      let x = rand() * w,
        y = river(x) + h * (rand() + rand() - 1) * 0.27;
      let r = Math.min(w, 1000) * (0.01 + 0.13 * rand());
      glow(x, y, r, r, rand() < 0.5 ? 'ice' : 'plum', 0.014 + rand() * 0.023);
    }
    for (let k = 0; k < w * 7; k++) {
      const x = rand() * w,
        y = k < w * 3 ? rand() * h : river(x) + h * (rand() + rand() + rand() - 1.5) * 0.21;
      const a = rand() ** 5 * 0.96 + 0.24;
      ctx.fillStyle = pal[['mist', 'ink', 'gold', 'ice'][Math.floor(rand() * 4)]];
      ctx.globalAlpha = (k < w * 3 ? 0.2 : 0.08) + rand() * (k < w * 3 ? 0.64 : 0.32);
      if (k % 113 === 0) {
        glow(x, y, 8, 8, 'ice', 0.46);
        ctx.fillRect(x - 0.35, y - 3.6, 0.7, 7.2);
        ctx.fillRect(x - 3.6, y - 0.35, 7.2, 0.7);
      }
      ctx.fillRect(x, y, a, a);
    }
    function ridge(layer, col, alpha) {
      const noise = Array.from({ length: 10 }, () => rand() * tau);
      function line(x) {
        let s = 0;
        for (let j = 0; j < 8; j++) s += Math.sin((x / w) * (15 * 2 ** j) + noise[j]) * 0.52 ** j;
        return (
          h * (0.95 + 0.027 * layer - (0.14 - 0.019 * layer) * (Math.abs(x / w - 0.5) * 2) ** 1.6) +
          s * Math.min(h / 115, 10) * (1 - layer * 0.12)
        );
      }
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x++) ctx.lineTo(x, line(x));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = pal[col];
      ctx.globalAlpha = alpha;
      ctx.fill();
      if (layer === 2) {
        ctx.globalAlpha = 1;
        for (let k = 0; k < w * 0.6; k++) {
          const x = rand() * w,
            y = line(x) + 1;
          const size = (Math.abs(x / w - 0.5) * 2) ** 1.7 * (rand() ** 2 * Math.min(h / 15, 65) + 5) + 3;
          for (let t = 0; t < 4; t++) {
            const l = size * (0.06 + 0.039 * t),
              ty = y - size * (1 - 0.2 * t);
            ctx.beginPath();
            ctx.moveTo(x, ty);
            ctx.lineTo(x - l, ty + size * 0.45);
            ctx.lineTo(x + l, ty + size * 0.45);
            ctx.fill();
          }
        }
      }
    }
    ridge(0, 'dusk', 0.68);
    ridge(1, 'deep', 0.94);
    ridge(2, 'abyss', 1);
    const sparks = get('.glimmers');
    sparks.replaceChildren();
    for (let k = 0; k < 42; k++) {
      const el = document.createElement('i'),
        r = rand() * 1.9 + 0.7;
      el.style.cssText =
        'left:' +
        rand() * 100 +
        '%;top:' +
        rand() * 82 +
        '%;width:' +
        r +
        'px;height:' +
        r +
        'px;animation-delay:-' +
        rand() * 5 +
        's;animation-duration:' +
        (rand() * 2 + 1) +
        's';
      sparks.append(el);
    }
    for (let k = 0; k < 2; k++) {
      const el = document.createElement('b');
      el.style.cssText =
        'left:' + (k ? 90 : 36) + '%;top:' + (k ? 14 : 59) + '%;animation-delay:' + (k ? 1 : 7) + 's';
      sparks.append(el);
    }
  }
  function wheel() {
    let marks = '';
    for (let k = 0; k < 120; k++) {
      marks +=
        '<path transform="rotate(' +
        k * 3 +
        ' 150 150)" d="M150 13v' +
        (k % 10 === 0 ? 12 : k % 5 === 0 ? 7 : 3) +
        '"/>';
      if (k % 15 === 0)
        marks +=
          '<path transform="rotate(' + k * 3 + ' 150 150)" fill="currentColor" d="M150 5l4 8-4 8-4-8Z"/>';
    }
    return (
      '<svg aria-hidden="true" class="wheel" viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width=".8"><g opacity=".66">' +
      marks +
      '</g><g opacity=".5"><circle cx="150" cy="150" r="137"/><circle cx="150" cy="150" r="121"/><circle cx="150" cy="150" r="115" stroke-dasharray="1 5"/></g></svg>'
    );
  }

  let scheduled = false;
  function redraw() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scenery();
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(sky);
  else window.addEventListener('resize', redraw);
  redraw();

  return { images: glyphs.map((_, i) => art(i)), wheel };
})();
