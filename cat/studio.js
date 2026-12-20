// Blend a small dab into the current ink, never into the original swatch.
export function blend(ink, paint) {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map(i =>
    Math.round((channel(ink, i) * 2 + channel(paint, i)) / 3)
      .toString(16).padStart(2, '0')
  ).join('').toUpperCase();
}

function stamp(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.26);
  ctx.fillStyle = color;
  for (const [cx, cy, angle] of [[-32,-8,-.5],[-12,-27,-.17],[12,-27,.17],[32,-8,.5]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 9, 14, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fill(new Path2D('M-26 21 Q-6 -20 12 1 C24 16 43 37 10 34 Q0 29 -12 35 Q-34 39 -26 21'));
  ctx.restore();
}

// Draw an original moonlit postcard, including the actual, unmixed lucky color.
function backdrop(ctx, date, color, lang) {
  const ink = '#31244a', gold = '#ffdc8e';
  const sky = ctx.createLinearGradient(0, 0, 730, 660);
  sky.addColorStop(0, '#201e51');
  sky.addColorStop(1, '#574078');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 660);
  ctx.lineJoin = 'miter';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c9a679';
  ctx.strokeRect(23, 23, 914, 614);
  ctx.fillStyle = gold;
  for (const [x,y,r] of [[77,77,14],[143,133,7],[261,64,8],[725,92,12],[854,136,22],[630,491,10],[95,425,17],[800,301,12],[560,586,12],[472,126,6],[57,581,7],[883,423,6]]) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r,r);
    ctx.fill(new Path2D('M0 -1.5 Q.1 -.1 1 0 Q.1 .1 0 1.5 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.5'));
    ctx.restore();
  }
  ctx.save();
  ctx.translate(785, 488);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  function shape(d, fill) {
    const path = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    ctx.stroke(path);
  }
  shape('M-104 -154 C-272 40 -33 212 116 63 Q-135 130 -104 -154Z', gold);
  shape('M-92 -45 L-96 -119 Q-93 -138 -42 -94 Q0 -105 38 -94 Q91 -142 90 -115 L88 -48 C128 49 52 70 0 70 S-137 58 -92 -45Z', '#ffecd2');
  shape('M-81 -50 L-80 -96 L-48 -72 Z M45 -71 L74 -96 L75 -53 Z', '#ffa3a1');
  shape('M-60 -9 Q-47 9 -32 -9 M28 -9 Q41 9 54 -9 M-20 18 Q-14 30 -3 18 Q9 29 15 18');
  shape('M-7 11 H2 L-3 16Z', ink);
  shape('M-69 12 L-112 7 M-68 26 L-110 32 M62 12 L108 7 M62 26 L106 32');
  shape('M-86 45 Q-6 77 78 45 L88 76 Q1 109 -91 75Z', color.hex);
  shape('M-5 56 l9 17 18 2-13 14 3 20-17-9-18 9 4-20-14-14 20-2Z', gold);
  ctx.restore();
  ctx.fillStyle = color.hex;
  ctx.beginPath();
  ctx.arc(93, 540, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffebbd';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(color[lang], 136, 555, 430);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText((lang === 'zh' ? '占卜小貓' : 'Fortune Cat') + '   ·   ' + date, 70, 607);
}

export function makeStudio($, t) {
  const paper = $('paper');
  const ctx = paper.getContext('2d');
  const strokes = [];
  let reading, ink, active, tool = 'pen';
  let cursor = { x: 480, y: 330 };

  function setInk(hex) {
    ink = hex;
    $('paintDot').style.background = ink;
    $('ink').textContent = ink;
  }

  function draw(stroke, from = 0) {
    const { mode, color, points } = stroke;
    const first = points[from];
    if (mode === 'paw') return stamp(ctx, first.x, first.y, color);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 17;
    ctx.beginPath();
    if (points.length === 1) {
      ctx.arc(first.x, first.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(first.x, first.y);
      for (let i = from + 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
    }
  }

  function controls() {
    $('undo').disabled = $('clearArt').disabled = !strokes.length;
    for (const mode of ['pen', 'paw']) $(mode).setAttribute('aria-pressed', String(mode === tool));
  }

  function repaint() {
    backdrop(ctx, reading.date, reading.color, reading.lang);
    for (const stroke of strokes) draw(stroke);
    controls();
  }

  function point(event) {
    const rect = paper.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * paper.width / rect.width,
      y: (event.clientY - rect.top) * paper.height / rect.height };
  }

  function start(pt) {
    const stroke = { mode: tool, color: ink, points: [pt] };
    strokes.push(stroke);
    draw(stroke);
    controls();
    return stroke;
  }

  paper.addEventListener('pointerdown', event => {
    if (active || event.button !== 0 || !event.isPrimary) return;
    paper.setPointerCapture(event.pointerId);
    active = { id: event.pointerId, stroke: start(point(event)) };
  });
  paper.addEventListener('pointermove', event => {
    if (active?.id !== event.pointerId || active.stroke.mode !== 'pen') return;
    const { stroke } = active;
    stroke.points.push(point(event));
    draw(stroke, stroke.points.length - 2);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    paper.addEventListener(name, e => {
      if (active?.id === e.pointerId) { active = null; repaint(); }
    });
  }
  paper.addEventListener('keydown', e => {
    const step = 30;
    const move = { ArrowUp: [0,-step], ArrowDown: [0,step], ArrowLeft: [-step,0], ArrowRight: [step,0] }[e.key];
    if (!move && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (move) {
      cursor = { x: Math.max(30, Math.min(930, cursor.x + move[0])), y: Math.max(30, Math.min(630, cursor.y + move[1])) };
    } else start(cursor);
    $('cursor').hidden = false;
    $('cursor').style.left = cursor.x / 9.6 + '%';
    $('cursor').style.top = cursor.y / 6.6 + '%';
  });
  paper.addEventListener('blur', () => { $('cursor').hidden = true; });
  for (const mode of ['pen','paw']) $(mode).onclick = () => { tool = mode; controls(); };
  for (const button of document.querySelectorAll('[data-paint]')) {
    button.style.setProperty('--paint', button.dataset.paint);
    button.onclick = () => setInk(blend(ink, button.dataset.paint));
  }
  $('resetColor').onclick = () => setInk(reading.color.hex);
  $('undo').onclick = () => { active = null; strokes.pop(); repaint(); };
  $('clearArt').onclick = () => { active = null; strokes.length = 0; repaint(); };
  $('saveArt').onclick = () => {
    const a = document.createElement('a');
    a.download = 'fortune-cat-' + reading.date + '.png';
    a.href = paper.toDataURL('image/png');
    a.click();
  };

  function collapse() {
    active = null;
    $('studio').hidden = true;
    $('openStudio').hidden = false;
    $('openStudio').setAttribute('aria-expanded', 'false');
  }
  $('closeStudio').onclick = () => {
    collapse();
    $('openStudio').focus({ preventScroll: true });
    $('headline').scrollIntoView({ block: 'start' });
  };

  function reset() {
    collapse();
    strokes.length = 0;
    tool = 'pen';
    reading = null;
    cursor = { x: 480, y: 330 };
  }
  return {
    reset,
    setReading(date, sign, color, lang) {
      if (!reading || date !== reading.date || sign !== reading.sign) {
        reset();
        setInk(color.hex);
      }
      reading = { date, sign, color, lang };
      paper.setAttribute('aria-label', t('小卡畫布，用手指塗鴉，或按方向鍵移動、空白鍵落筆', 'Draw on your card, or use arrows to move and Space to paint'));
      if (!$('studio').hidden) repaint();
    },
    open() {
      $('studio').hidden = false;
      $('openStudio').hidden = true;
      $('openStudio').setAttribute('aria-expanded', 'true');
      repaint();
      $('resetColor').focus({ preventScroll: true });
      $('studio').scrollIntoView({ block: 'start' });
    }
  };
}
