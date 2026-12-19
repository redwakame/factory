// Small isometric sprites, drawn in local units. All facades meet at the near corner.
(() => {
  'use strict';
  const edge = '#5d4840';
  const path = (d, fill, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const pen = (d, color, w = 1) => path(d, 'none', color, w);
  const box = (x, y, w, h, fill, stroke = 'none', line = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;
  const oval = (x, y, rx, ry, fill, stroke = 'none', line = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const times = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
  const diamond = (x, y, r, fill, line) =>
    path(`M${x} ${y-r/2}l${r} ${r/2}-${r} ${r/2}-${r}-${r/2}Z`, fill, line);
  // Rings with a half-step raised north edge.
  const rim = (y, r, h, light, dark, top, line = edge) =>
    path(`M${80-r} ${y-r/2}l${r} ${r/2}v${h}l-${r}-${r/2}Z`,light,line) +
    path(`M80 ${y}l${r}-${r/2}v${h}l-${r} ${r/2}Z`,dark,line) +
    (top ? diamond(80, y-r/2, r, top, line) : '');
  const facing = (y, left, art) => group(`matrix(${left?1:-1} .5 0 1 ${left?24:136} ${y-28})`, art);
  const colorways = [
    // mansard, light roof, dark roof, shutters, carpentry
    ['#53668a','#8aa3bb','#3b486a','#5485a7','#2d516f'],
    ['#b95749','#ec9380','#8d413c','#558967','#3e6456'],
    ['#657c86','#a0b7b5','#415561','#688750','#475f42'],
    ['#665c86','#a993b5','#443955','#8e679d','#593661'],
    ['#557d80','#8ab7a8','#3a565e','#b07045','#7b4735'],
    ['#55739c','#8faacf','#334a72','#aa5246','#803732']
  ];
  // Temporary facades keep the same footprint, floor count and entrance.
  const spiritRoofs={
    luck:['#ef992f','#ffdb60','#bf5a17','#21866e','#11503e'],
    jinx:['#44396e','#756896','#272541','#485373','#2d2249']
  };
  const palette=variant=>spiritRoofs[variant]||colorways[variant%6];
  function charms(variant,eaves,cottage=false){
    if(!spiritRoofs[variant])return '';
    // Keep the sign of the blessing to the right of the chimney. A landmark
    // has a permanent crown at the centre of its roof.
    const place=cottage?'translate(114 25) scale(1.35)':'translate(129 17)';
    if(variant==='jinx'){
      const cloud=group(place,
        path('M-18 10C-31 10-30-8-17-8C-14-19 5-20 10-10Q18-11 20-5C32-4 30 11 20 11Z',
          '#494476','#261f49',2.7)+
        path('M-25 2Q-25-6-16-5C-9-19 6-15 9-5Q-5-10-11 0Q-21-3-25 2Z','#aa9ada')+
        path('M-6 5L6 2L1 13L10 12L-7 31L-3 18L-12 19Z','#fff593','#392154',2.2)+
        pen('M-18 15l-4 8M18 15l-4 8M23 22l-3 6','#263058',4)+
        pen('M-18 15l-4 8M18 15l-4 8M23 22l-3 6','#82def7',2));
      const crack=pen('M84 3l6 7-4 5 9 12-3 8m-5-20 9-4 2-5','#44375b',2.4);
      return cloud+group(`translate(0 ${eaves})`,crack);
    }
    const star=group(place,
      path('M0-16L6-5L20-3L10 7L13 20L0 14L-13 20L-10 7L-20-3L-6-5Z','#ffd538','#9e4a10',2.5)+
      path('M0-10L4 1L13 0L4 6L0 14L-4 5L-13 0L-3 0Z','#fffdbc')+
      pen('M-22 5v11m-5-6h10M20-13v9m-4-5h9','#fffde4',3));
    const trim=group(`translate(0 ${eaves})`,
      pen('M26-27Q48-1 80 0Q112-1 134-27','#ae5612',4)+
      pen('M26-27Q48-1 80 0Q112-1 134-27','#ffe76a',2)+
      times(9,i=>{
        const d=(i-4)/4;
        return oval(80+54*d,1-27*d*d,3.1,3.6,i%2?'#fffad8':'#ffba30','#9a4910');
      }));
    return star+trim+path('M15 69l3 10 7 3-7 3-3 9-3-9-7-3 7-3Z','#fffbe4','#ffb512',1.6);
  }
  function flowers(x,y) {
    return group(`translate(${x} ${y})`,
      box(-6,0,12,3,'#ac6246','#784137') +
      pen('M-6-1H6','#478445',3) +
      pen('M-5-2h1m5 1h1m2-2h1','#e94251',2.5) +
      pen('M-2-3h1m4 2h1','#ffcd7c',2));
  }
  function pane(x, y, tones, shaded, bloom, shop) {
    const glint = shaded ? '#c7c4b8' : '#fff4d7';
    return group(`translate(${x} ${y})`,
      (shop ? '' : box(-8,0,16,14,tones[3],tones[4]) +
        pen('M-7 2v9M7 2v9',tones[4],.8)) +
      box(-5,-1,10,16,glint,'#936f55') +
      box(-3.6,1,7.2,12,shop ? '#fdc25a' : '#304659') +
      path('M-3 2h5l-5 6Z',shop?'#fff3a4':'#94bcd0') +
      pen('M0 1v12M-3.8 6h7.6',glint) +
      box(-6,14,12,2,glint,'#997556',.75) + (bloom ? flowers(0,14) : ''));
  }
  function door(tones, hotel) {
    return box(20,6,16,21,'#fff4dc','#886957') +
      box(22,8,12,19,tones[4],edge) +
      box(23,9,10,10,hotel?'#ffcf79':'#557183') +
      pen('M28 8v18M23 13h10',tones[3],1.5) +
      pen('M26 20v1M30 20v1','#ffe3a4',2) +
      box(19,26,18,2,'#d6b99e',edge);
  }
  function dormer(x,y,flip,tones) {
    return group(`translate(${x} ${y}) scale(${flip?-1:1} 1)`,
      path('M-6 0l6-6 7 3 2 6-9-1Z',tones[2],edge) +
      path('M-6 0l6-6 6 8v12l-12-5Z','#ffedcb',edge) +
      path('M-3 1l6 2v8l-6-2Z','#3d546e',edge) +
      pen('M-2 2v3l3-2','#b5d0da',1.4) +
      pen('M-7 0l7-7 7 9','#fbe9c8',2));
  }
  function roof(y, tones) {
    const [mid,light,dark] = tones;
    return group(`translate(0 ${y})`,
      rim(0,60,3,'#fcf1d9','#d3b89a',null) +
      path('M20-30l60 30 60-30-12-14-48-19-48 19Z',dark,edge,1.4) +
      path('M20-30l12-14 48 24V0Z',mid,edge) +
      path('M32-44l48-18 48 18-48 24Z',light,edge) +
      pen('M32-44l48 24 48-24M32-44l48-18 48 18','#efe6d7',1.5) +
      times(5, i=>pen(`M${42+i*8}-${39-i*4}l-${10-i*2} ${15+i}M${118-i*8}-${39-i*4}l${10-i*2} ${15+i}`,dark,1.3)) +
      pen('M27-37l53 27 54-27M57-53l46 21M72-58l47 22',light,1) +
      pen('M41-47l48 23M50-51l48 23M59-54l48 22M69-58l48 22M79-62l46 22',mid,.8) +
      pen('M48-51l49 23M76-60l46 22','#ffefcc',.8) +
      pen('M21-30L80-1l59-29','#fae9cf',1.5) +
      path('M89-51v-12l11-4 6 3v12l-11 5Z','#bd765e',edge) +
      path('M89-51v-12l6 3v13Z','#eed2ad',edge) +
      path('M88-63l12-5 7 3-12 6Z','#f6dbc4',edge) +
      pen('M94-63l7-3','#664a48',2) +
      dormer(41,-33,false,tones) + dormer(65,-21,false,tones) +
      dormer(117,-31,true,tones) + dormer(94,-19,true,tones));
  }
  function awning(y, left, hotel) {
    const red = hotel?'#304d65':'#cc3834';
    const salmon = hotel?'#497088':'#ef6050';
    return group(`translate(80 ${y}) scale(${left?1:-1} 1)`,
      group('matrix(1 .5 0 1 -56 -28)',
        times(9,i=>path(`M${i*6} 0h6l-6 9h-6Z`,i%2?'#fff3cb':salmon,'#654138',.4) +
          path(`M${i*6-6} 9h6v2q-3 4-6 0Z`,i%2?'#f9dfba':red,'#6a4031',.6))) +
      pen('M-56-28l54 27','#73412f',1.5));
  }
  function bistro(x,y) {
    return group(`translate(${x} ${y})`,[-1,1].map(a=>group(`scale(${a} 1)`,
      pen('M8-8v10M6-1v4M11-1v3','#65503a',1.4) +
      oval(8,-2,4,2,'#c68144',edge) + oval(10,-7,2.5,3.5,'#edbb78',edge))).join('') +
      pen('M0-6V3M-3 3h6',edge,2) +
      oval(0,-6,6.5,3.5,'#fff2d0',edge) + pen('M0-8v-2','#bd4e37',3));
  }
  function planter(x, y) {
    return group(`translate(${x} ${y})`,
      oval(0,0,8,3,'#62482c55') +
      path('M-5-7H5L3 0H-3Z','#b65f39','#703923') +
      pen('M-3-4L-2-1','#ffc67f',2) +
      oval(0,-12,6,8,'#538435','#3f6234')+
      oval(-1,-14,4,6,'#89ae46') + pen('M-3-16h3M-2-18h2','#d8e26a',2));
  }
  // A low, gable-roofed starter home on a snowy plot.
  function cottage(variant) {
    const [mid,light,dark,trim,wood]=palette(variant);
    const gloomy=variant==='jinx';
    const frost='#f9fcff';
    const garden=diamond(80,120,78,'#a8bdca','#81969f') +
      diamond(80,117,78,'#e0edf5','#f9fcff') +
      path('M25 122l50 25 64-32-45-21Z','#c0d4e2') +
      pen('M56 128l-15 8','#baa293',13) +
      pen('M48 129l11 6m-18-2 11 6','#f4f0e8',2);
    const glass=(x,y)=>group(`translate(${x} ${y})`,
      box(-9,-1,18,18,trim,edge) +
      box(-6,-1,12,18,'#ffce77',edge,1.6) +
      box(-4,1,8,5,'#fff4ae') +
      pen('M-6 7H6M0-1V17',wood,1.5) +
      pen('M-8 17H8','#8d6752',4) +
      pen('M-8 15H8',frost,2.5));
    const front=group('matrix(1 .5 0 1 32 80)',
      box(0,0,48,37,gloomy?'#ada6bc':'#f9d49c',edge,1.6) +
      box(0,1,48,8,'#d39765') + box(0,34,48,3,'#be9377') +
      glass(11,13) + glass(38,13) +
      box(16,9,16,28,'#ffefca',edge) + box(18,11,12,26,wood,edge) +
      oval(24,21,5.5,6.5,'#f5ad53','#204f36',4) +
      oval(24,21,6,6.5,'none','#629436',2) +
      path('M18 12l6 3 6-3v7l-6-3-6 3Z','#e84039','#912e25') +
      pen('M21 23h2m3-5h2','#fff5bf',1.6)+oval(21,30,1.2,1.3,'#ffe29c'));
    const side=group('matrix(1 -.5 0 1 80 104)',
      path('M0 0L24-28L48 0V37H0Z',gloomy?'#867e9c':'#d5af80',edge,1.6) +
      pen('M0 1H48M24-21V36',wood,3) +
      pen('M0 34H48','#a58271',4)+
      oval(24,-8,6,6,'#ffd173',wood,2) +
      pen('M18-8H30M24-14V-2',wood,1.4) +
      glass(12,11) + glass(36,11));
    const slope=path('M26 81L54 36L106 62L132 81L128 85L104 68L80 109Z',dark,edge,2) +
      path('M26 81L54 36L106 62L80 109Z',mid,edge,1.5) +
      times(5,i=>pen(`M${31+i*5} ${74-i*8}l53 26`,dark,1.5)) +
      times(5,i=>pen(`M${35+i*9} ${85+i*4.5}l28-45`,light,1.2)) +
      pen('M27 81L80 108L105 63L132 81','#c2d5e0',4) +
      pen('M27 79L80 106L105 61L132 79',frost,3) +
      path('M41 54L54 36L106 62L100 73Q95 76 91 68Q80 73 77 63L61 56Q52 61 49 54Z',frost,'#c6dde7') +
      path('M34 70l13 6-7 4-9-5ZM68 94l11 5 5-8-11-2Z','#ecf7fd');
    const chimney=path('M54 45V23L66 29V51Z','#c26543',edge) +
      path('M66 51V29L73 25V45Z','#914035',edge) +
      pen('M55 31l10 5m-10 2 10 5m-6-10v7','#f6b588',1.5) +
      path('M52 23l9-5 15 7-10 6Z',frost,edge) +
      pen('M52 23l14 7 10-5',frost,3);
    const attic = group('translate(64 72) scale(1.55)',
      dormer(0,0,false,[mid,light,dark]) +
      pen('M-7-1L0-7L7 1',frost,2) +
      path('M-3 1l6 2v8l-6-2Z','#ffdb89',edge) +
      pen('M0 2v8M-3 5l6 2',edge,.8));
    const hedges=times(4,i=>group(`translate(${94+10*i} ${138-5*i})`,
      oval(0,0,8,5,'#5b8b61','#365a4d') + oval(-1,-3,6,3,frost)));
    return garden+front+side+slope+chimney+attic+hedges+planter(28,123)+charms(variant,106,true);
  }
  function building(type, variant) {
    if (type==='cottage') return cottage(variant);
    const cafe = type === 'cafe', hotel = type === 'hotel';
    const tones = palette(variant);
    const levels = hotel?3:2, floor = hotel?26:29;
    const height = levels*floor, y = cafe?133:hotel?151:142;
    const eaves = y-height;
    const patio = diamond(80,120,78,'#d0b698','#8e7a69') +
      diamond(80,118,78,'#ecddc4','#fff4df') +
      pen('M4 118l76 37 76-37','#fff6dd',2);
    const face = left => {
      const wall = variant==='jinx'?(left?'#bbb7cf':'#948aac'):
        variant==='luck'?(left?'#fff6ad':'#ffda79'):(left?'#fff0d0':'#ded1af');
      return facing(eaves,left,
        box(0,0,56,height,wall,edge,1.5) +
        box(0,0,56,5,left?'#eacda8':'#b5a18d') +
        times(levels, i=>group(`translate(0 ${i*floor})`,
          times(3, j=>i===levels-1 && j===1 && left ? door(tones,hotel) :
            pane(10+18*j,7,tones,!left,(j!==1 && i<levels-1)||(i===1 && !cafe),(cafe&&i>0)||hotel)) +
          box(0,floor-2,56,2,'#ecd3aa','#967760',.8))) +
        (cafe||hotel ? box(1,height-floor,54,10,'#f9e1b6',edge) : '') +
        (left && (cafe||hotel) ?
          `<text x="28" y="${height-floor+8.3}" fill="#59302a" font-family="Georgia,serif" font-weight="bold" font-size="10" text-anchor="middle">${hotel?'HÔTEL':'CAFÉ'}</text>` : ''));
    };
    const trim = hotel ? planter(52,144) + planter(108,144) :
      cafe ? '' : planter(43,130) + planter(111,132);
    return patio + face(true)+face(false) + roof(eaves,tones) + trim +
      (cafe||hotel ? awning(y-floor+10,false,hotel) + awning(y-floor+10,true,hotel) : '') +
      (cafe ? bistro(32,128)+bistro(60,143)+bistro(121,131)+planter(89,140) : '')+
      charms(variant,eaves);
  }
  function tower() {
    // Four flared feet frame two open arches and three stacked viewing galleries.
    const metal = '#734f43', shade = '#553e3c', sun = '#ffdda4';
    const park = rim(216,76,3,'#e1be9b','#b79d85','#d1dd8f','#817f53') +
      diamond(80,178,69,'#dfceaa','#fdf1cd') +
      pen('M17 178l63 31 63-31','#fff0d5',2);
    const hedges = times(2, side=>group(side?'translate(160 0) scale(-1 1)':'',
      times(7,i=>{
        const x=15+6*i, y=182+3*i;
        return oval(x,y,5.5,4,'#386040') + oval(x,y-3,5.5,4.5,'#6fa341','#406740') +
          pen(`M${x-2} ${y-5}h3`,'#bcd659',2) +
          pen(`M${x-3} ${y-1}h1`,i%2?'#fff4c4':'#fc7963',2);
      })));
    // A tapered iron truss between two horizontal edges.
    const truss = (bx,by,bw,tx,ty,tw,n) => {
      const p = (i,dir) => {
        const k=i/n;
        return [bx+(tx-bx)*k+dir*(bw+(tw-bw)*k)/2, by+(ty-by)*k].join(' ');
      };
      const zigzag = times(n,i=>`M${p(i,-1)}L${p(i+1,1)}H${p(i+1,-1).split(' ')[0]}L${p(i,1)}`);
      return path(`M${p(0,-1)}L${p(0,1)} ${p(n,1)} ${p(n,-1)}Z`,'#ab7c59',shade,1.7)+
        pen(zigzag,metal,1.7)+pen(zigzag,sun,.65)+
        pen(`M${p(0,-1)}L${p(n,-1)}`,'#edbc80',2)+
        pen(`M${p(0,1)}L${p(n,1)}`,shade,2);
    };
    const arch = group('matrix(1 .5 0 1 25 179)',
      path('M0 0L24-57H55V0H49C50-39 22-45 9 0Z','#966344',shade,2)+
      pen('M7-3C22-50 51-43 50-4M10-19H51M17-35H53M23-50H55','#f1c38d',1.8)+
      pen('M9-7C30-55 48-40 50-11M28-53L38-32 48-53M21-43H54',shade,1.7));
    const gallery = (y,r,h) =>
      rim(y,r,h,'#e5b17b','#98634d','#ac7b56',shade) +
      pen(`M${80-r} ${y-r/2+1}l${r} ${r/2} ${r}-${r/2}`,sun,1.4)+
      times(Math.floor(r/3),i=>pen(`M${78-i*3} ${y-i*1.5+1}v${h-3}M${82+i*3} ${y-i*1.5+1}v${h-3}`,shade,1.5));
    const column = (x,y) => group(`translate(${x} ${y})`,
      path('M-10 0v-5l10-5 10 5v5L0 5Z','#c4a78b','#7d6452')+
      path('M-10-5l10 5v5l-10-5Z','#f9dcb8','#906d57')+
      diamond(0,-5,10,'#ffebcf','#9a775d'));
    return park + column(80,153) + truss(80,148,12,80,110,8,4) +
      arch + group('translate(160 0) scale(-1 1)',arch) +
      column(25,179)+column(135,179)+truss(25,174,13,50,131,9,5)+
      truss(135,174,13,110,131,9,5) + column(80,206)+truss(80,201,12,80,143,9,5) +
      gallery(140,35,8) +
      truss(54,126,9,66,94,7,4) + truss(106,126,9,94,94,7,4) +
      truss(80,139,10,80,103,7,4) +
      pen('M59 116L80 111 102 115M61 108L80 128 99 109M63 103L80 120 97 103',metal,2) +
      gallery(101,19,6) +
      truss(72,93,9,79,28,4,9) + truss(88,93,9,81,28,4,9) +
      pen('M72 85L88 74H73L87 85H72M75 67H85L76 58H84L75 67',metal,1.7) +
      gallery(30,8,4) +
      path('M75 28V23H78V16L80 10L82 16V23H85V28Z','#edc28c',shade,1.5) +
      pen('M80 3V16',metal,2) + oval(80,4,2,2,'#db6c51') + hedges;
  }

  const foliage = [
    ['#365a39','#588533','#86af39','#bcd858','#e1ee89'],
    ['#244f3c','#407445','#629b4d','#98be54','#d5e87d'],
    ['#345d46','#538246','#8ab64f','#bada58','#e6f183'],
    ['#6e5535','#ad6432','#df8739','#ffb54a','#ffe688']
  ];
  // Overlapping clumps with sunlit north-west tips.
  function tree(variant) {
    const [shadow,dark,mid,light,sparkle]=foliage[variant%4];
    const crown = [[0,70,52],[-31,76,29],[28,82,29],[-33,55,25],[25,49,30],[-5,38,30],
      [41,63,19], [25,92,17], [13,80,21], [-14,93,18], [-33,80,21], [-45,59,15],
      [19,56,22], [-9,63,25], [26,41,15], [-29,45,20], [1,32,23], [-16,28,13]];
    const slant = (variant%3-1)*7;
    const base = crown.map(([x,y,r])=>{
      const dx=x+slant*(1-y/100);
      return oval(dx,y,r+1.7,r*.9+1.7,shadow);
    }).join('');
    return oval(86,139,54,14,'#4f6e3b55') +
      path('M68 142L74 101L48 71L77 89L104 71L87 107L91 137L106 144L79 141L61 146Z',
        '#755038','#473f2e',2.5) +
      pen('M76 100L74 135L67 141M78 144L80 139','#c4894b',4) +
      group(`translate(80 0) scale(${variant%2?'-1':'1'} 1)`,
        base + crown.map(([x,y,r],i)=>{
          const dx = x+slant*(1-y/100);
          if(i<6) return oval(dx,y,r,r*.9,dark);
          const bright = (y<65 && dx<16) || (dx<-21 && y<85);
          const c = bright ? light : mid;
          const top = bright ? sparkle : light;
          return oval(dx,y,r,r*.9,c) +
            oval(dx-r*.44,y-r*.43,r*.46,r*.41,c) +
            oval(dx+r*.39,y-r*.4,r*.47,r*.43,c) +
            pen(`M${dx-11} ${y-10}h8m-10 5h5m10-7h10m-1 5h4M${dx-5} ${y+1}h4`,top,4) +
            pen(`M${dx+1} ${y+5}h6m-1-4h5m-7 10h5`,bright?mid:dark,3);
        }).join(''));
  }

  const cache = new Map();
  window.scenery = (type, variant = 0) => {
    const key=type+':'+variant;
    if (!cache.has(key)) {
      const height=type==='tower'?220:160;
      const art=type==='tower'?tower():type==='tree'?tree(variant):building(type,variant);
      cache.set(key,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 ${height}" stroke-linejoin="round">${art}</svg>`);
    }
    return cache.get(key);
  };
})();
