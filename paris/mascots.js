// Original travel companions. Layer flat colours, cel shadows and highlights
// in a 100-unit square. Nothing in the SVG needs document-wide IDs.
(() => {
  'use strict';
  const ink = '#392a32';
  const path = (d, fill, stroke = ink, width = 1.8) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const paint = (d, fill) => path(d, fill, 'none');
  const line = (d, stroke = ink, width = 1.8) => path(d, 'none', stroke, width);
  const oval = (x, y, rx, ry, fill, stroke = 'none') =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const eye = (x, y) => oval(x,y,3,4,ink) + oval(x+.7,y-1.8,1,1,'white');
  const blush = (x, y) => oval(x,y,4.4,2.6,'#ffada0');
  const blue = '#3865ad', cream = '#fff3d5', snow = '#fffdf5';
  const gold = '#ffcb74', nut = '#d68943', orange = '#fa923d';
  const charcoal = '#373347', silver = '#c5cbdf';

  function boots(fur, shadow, pose) {
    if (pose === 'shock') {
      const kick = path('M49 85Q30 73 21 83Q16 90 28 95Q37 96 49 85Z',fur) +
        line('M21 88L25 87M24 92L27 90',ink,1.4);
      return kick + '<g transform="translate(100) scale(-1 1)">' + kick + '</g>';
    }
    if (pose === 'laugh' || pose === 'happy') {
      return path('M35 81L48 82V92Q50 98 43 98H33Q30 95 33 92L35 81Z',fur)
        + paint('M36 83L47 84V89H37L35 94H33Z',shadow)
        + line('M38 97V95M43 97V95',ink,1.2)
        + path('M52 84L64 77L72 84Q80 78 82 85Q82 94 70 95Q60 94 52 84Z',fur)
        + line('M79 89L76 87M74 93L72 90',ink,1.3);
    }
    if (pose === 'angry') {
      return path('M35 80H64L76 91Q84 98 73 98H60L50 87L41 98H25Q19 94 28 91Z',fur)
        + line('M29 97L30 94M34 97L35 94M68 97L67 94M73 97L72 94',ink,1.25);
    }
    return path('M35 81L48 82V92Q50 98 43 98H33Q30 95 33 92L35 81ZM55 83L67 82L68 91Q75 97 68 97H57Q54 97 55 93Z', fur)
      + paint('M36 83L47 84V89H37L35 94H33ZM56 84L66 83L67 89H59V95H56Z',shadow)
      + line('M38 97V95M43 97V95M63 96V94M68 96V94', ink,1.2);
  }
  function bow(pale, base, dark) {
    return path('M-2 -3Q-17 -14 -15 -4L-15 5Q-15 13 -2 4L3 4Q16 13 15 3V-4Q16 -13 2 -3Z',base)
      + paint('M-14 -6L-7 -4L-13 -2V2ZM13 -6L7 -4H12V2Z',pale)
      + paint('M-14 2Q-10 5 -3 0L-3 4Q-15 12 -14 2M14 2Q12 5 3 0L3 3Q15 12 14 2',dark)
      + line('M-8 -1L-4 0M4 0L9 -2',dark,1.6)
      + oval(0,0,4.1,4.7,base,ink) + oval(-.6,-1.7,2,1.5,pale);
  }


  // All wardrobe pieces use the same head, wrist and waist anchors. Layer
  // the hat last so the facial reactions still work in every chapter.
  const group = (x,y,angle,scale,svg) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${svg}</g>`;
  const paw = [gold,snow,'#683b32',charcoal];
  const gilt = '#ffc353', sun = '#fff2a3', bronze = '#ab5627';

  function sakura(x,y,size,petal,centre,outline = 'none') {
    let flower = '';
    for (let n = 0; n < 5; n++) {
      flower += group(0,0,n*72,1,
        path('M0 1Q-4 -4 -1.9 -6.4L0 -5L1.9 -6.4Q4 -4 0 1Z',petal,outline,.78));
    }
    return group(x,y,-9,size,flower + oval(0,0,1.6,1.6,centre));
  }

  // Indigo with a gold blossom, cherry silk, jade leaves and plum brocade.
  // base, fold, glint, sash, sash shadow, ornament
  const silk = [
    ['#244686','#14284e','#5887ce','#ec483c','#ac2543',gilt],
    ['#ff9db7','#c33e77','#ffd5d3','#bc2855','#7d204e',snow],
    ['#248365','#175249','#74c989','#fb9b27','#b05726','#e7fa94'],
    ['#8151b1','#493074','#b890eb','#ffb335','#b75a35','#f9ddff']
  ];

  function kimono(id,pose) {
    const [base,shade,light,sash,edge,thread] = silk[id];
    const sleeve = path('M33 58Q23 60 19 69L17 82Q27 89 36 85L40 65Z',base) +
      paint('M18 81Q28 84 32 76L33 63L36 66L35 84Q28 88 18 81',shade) +
      line('M21 69Q24 62 31 61',light,2.2) +
      line('M18 80Q24 84 30 83',thread,1.2) +
      (id === 2
        ? paint('M24 77Q20 72 25 68Q27 73 24 77M24 77Q26 71 31 73Q30 77 24 77',thread)
        : sakura(25,74,.69,thread,sash)) +
      oval(31,68,.95,.95,thread);
    return path('M34 56H66L69 70L71 89Q50 94 29 89L31 66Z',base) +
      paint('M31 66L38 64L36 86L66 87L69 73L70 88Q51 93 30 88Z',shade) +
      line('M33 85L37 89L41 86L45 90L50 86L55 90L60 86L64 89L68 85',light,1.5) +
      paint('M34 59H67L52 75Z',snow) +
      path('M35 57L57 73L51 78L31 61Z',base,shade,1.25) +
      line('M34 59L54 74',light,1.35) +
      path('M64 57L40 74L47 78L70 61Z',base,shade,1.3) +
      line('M66 59L45 74',light,1.55) +
      (pose ? '' : sleeve + '<g transform="translate(100) scale(-1 1)">' + sleeve + '</g>' +
      oval(17,73,4.2,5.4,paw[id],ink) + (id === 3 ? '' : oval(83,73,4.2,5.4,paw[id],ink))) +
      path('M32 72Q50 75 68 72V83Q50 86 32 83Z',sash,ink,1.55) +
      paint('M33 79Q46 83 67 77V82Q50 85 33 82Z',edge) +
      line('M33 74Q51 77 67 74M33 81Q51 84 67 81',gilt,1.25) +
      line('M33 78Q51 81 67 78',sun,1.45) +
      oval(52,79,4,4,gilt,edge) + oval(52,79,2,2,sun) +
      sakura(63,67,.55,thread,sash) + sakura(38,67,.48,thread,sash);
  }

  function japanHead(id) {
    switch (id) {
      case 0: // Tied festival headband.
        return path('M27 22Q12 22 8 9Q19 6 27 17Q24 6 31 4Q38 8 32 23Z','#e8413b') +
          paint('M11 10Q22 11 25 19L16 13L16 15Z','#ff9280') +
          path('M25 18Q45 4 71 14L78 24Q55 17 27 29Z','#de3933') +
          line('M28 20Q49 8 70 16',cream,1.7) +
          paint('M33 22Q61 15 76 22Q54 18 33 26','#ac2435') +
          oval(29,21,9,9,'#193766',ink) + sakura(29,21,1.17,gilt,bronze);
      case 1: // Paired kanzashi with two strands of silk petals.
        return line('M20 25L37 5M20 27L44 12',bronze,2.6) +
          line('M18 25V42M13 24V37',bronze,1.5) +
          paint('M29 19Q38 6 44 9Q39 19 29 19M26 21Q33 28 40 24Q39 20 26 21','#4e9769') +
          sakura(33,13,1.19,'#ffdbdb',gilt,'#9f395a') +
          sakura(20,21,1.68,'#f35b85',sun,'#98204f') +
          oval(18,34,1.95,3,'#f38ca4') + oval(13,35,2.1,3.2,gilt) +
          oval(18,41,2.2,3.2,'#ef6583');
      case 2: // Twisted green cord and a sprig of leaves.
        return path('M22 26Q49 12 82 24L82 30Q50 20 23 33Z','#176551') +
          line('M29 26L34 29M39 23L44 26M49 22L54 25M59 22L64 25M69 23L74 26',sun,2.2) +
          path('M29 28Q21 16 29 9Q37 14 29 28M30 26Q35 12 45 15Q45 24 30 26Z','#71bb52') +
          line('M29 17V25L38 18','#27825e',1.45) + oval(29,27,4.1,4.1,gilt,ink);
      default: // Lacquered folding fan.
        return group(33,24,-19,1,
          path('M0 2L-19 -10Q-15 -22 0 -22Q16 -22 19 -10Z','#8a51bc') +
          line('M-16 -10Q-10 -19 0 -19Q11 -19 16 -10',gilt,2.7) +
          line('M-10 -15L0 1L10 -15M0 1V-18','#dcb3fa',1.7) +
          sakura(0,-4,1.04,gilt,'#a2383b','#943336'));
    }
  }

  const linen = [
    ['#194e96','#50d9dc','#d63232'],
    ['#008984','#65e5c9','#de2a61'],
    ['#235545','#91d855','#d6522b'],
    ['#543691','#bda0f5','#21c8d8']
  ];

  function jewel(id,x,y,size) {
    const [base,light,gem] = linen[id];
    return group(x,y,0,size,
      path('M0 -8L7 0L0 8L-7 0Z',gilt,ink,1.15) +
      path('M0 -5L4.5 0L0 5L-4.5 0Z',gem,base,1.1) +
      paint('M0 -4L-3.5 0H0Z',light) + oval(-1,-1.6,1.1,1,snow));
  }

  function tunic(id,pose) {
    const [base,light] = linen[id];
    return (pose ? path('M34 54L66 55L73 88Q51 94 28 88Z',snow) :
      path('M34 54L66 55Q77 61 81 72L70 77L73 88Q51 94 28 88L31 77L19 72Q22 59 34 54Z',snow)) +
      paint('M29 75L36 66L38 75L35 86L67 87L63 72L68 70L72 87Q48 92 29 87L32 76Z','#e1be96') +
      line('M40 81L38 87M48 82V88M54 82L55 88M62 80L64 86','#efceb1',1.5) +
      (pose ? '' : path('M20 72L30 76Q28 84 21 81Q16 79 20 72Z',paw[id]) +
      (id === 3 ? '' : path('M72 76L80 72Q85 81 77 81Z',paw[id])) +
      line('M21 73L28 76M74 76L80 73',gilt,2.5)) +
      path('M30 75Q51 79 70 75V81Q53 85 30 81Z',base,ink,1.35) +
      line('M32 80Q50 83 69 80',gilt,1.7) +
      path('M45 79H56L59 91H42Z',gilt,bronze,1.35) +
      line('M50 83V89',base,2.8) +
      // Beaded collar draped over both shoulders.
      path('M24 60Q50 51 76 60Q70 76 51 78Q31 76 24 60Z',gilt) +
      path('M28 61Q49 57 72 61Q67 73 51 76Q34 74 28 61Z',base,bronze,1.1) +
      line('M33 62Q50 78 68 62',light,3.8) +
      line('M35 66L32 68M41 69L39 73M60 69L62 73M66 66L69 68',gilt,1.7) +
      jewel(id,51,73,.94);
  }

  function egyptHead(id) {
    const [base,light] = linen[id];
    const band = path('M22 21Q50 11 79 20L80 27Q52 19 23 28Z',gilt) +
      line('M25 24Q51 16 78 23',base,3);
    switch (id) {
      case 0:
        return path('M22 25Q19 8 41 6Q68 1 78 20L72 24Q48 20 22 29Z',snow) +
          paint('M24 20Q31 8 66 11Q40 11 39 20Z','#eac694') +
          line('M29 14Q44 22 68 17','#cca483',1.55) +
          band + jewel(0,56,19,1.1) +
          path('M26 21Q9 25 10 40L19 34L16 40L23 39L30 23Z',base) +
          line('M16 30L23 36M21 25L26 31',gilt,1.9);
      case 1:
        return band + group(30,23,-24,1,
          path('M0 2Q-16 -1 -15 -13Q-2 -12 0 2M0 2Q16 -2 15 -13Q4 -12 0 2Z',base) +
          path('M0 0Q-10 -10 0 -20Q9 -10 0 0Z',light,ink,1.5) +
          line('M-10 -8L0 0L10 -8M0 0V-10',sun,1.7) + jewel(1,0,1,.83));
      case 2:
        return band + group(50,20,-2,1,
          path('M-4 -3Q-13 -3 -20 -11Q-24 -2 -13 2L-5 3ZM4 -3Q13 -3 20 -11Q24 -2 13 2L5 3Z',base) +
          line('M-7 0L-16 -5M7 0L16 -5',gilt,1.8) + jewel(2,0,0,1.21));
      default:
        return path('M25 21Q27 5 48 4Q69 5 72 21Z','#f0c681') +
          line('M31 14Q38 3 53 7',sun,2.4) +
          path('M26 15Q49 10 71 15L72 22L25 23Z',base) +
          path('M17 23Q51 14 83 23Q88 28 78 28Q48 22 21 28Q13 27 17 23Z','#f7d995') +
          jewel(3,49,17,.82);
    }
  }

  function scarf() {
    return path('M32 62Q22 61 14 56L15 61L10 62Q21 70 34 68Z','#eb3f39') +
      line('M17 60L20 65',cream,1.5) +
      path('M31 56Q47 65 67 58L68 64Q58 71 38 68Q30 66 31 56Z','#ea3734') +
      paint('M35 62Q49 68 66 63Q53 70 36 66Z','#ae2535') +
      path('M34 63Q30 69 24 74L29 74L30 78Q38 74 38 65Z','#ef413a') +
      line('M29 72L32 74',cream,1.5) + oval(35,63,4.6,4.5,'#fa4e41',ink);
  }

  const outfit = (id,chapter,pose) => chapter === 'japan' ? kimono(id,pose) : tunic(id,pose);
  const headpiece = (id,chapter) => chapter === 'japan' ? japanHead(id) : egyptHead(id);

  const lean = {happy: -4, smug: 7, shock: 0, laugh: -6, angry: -2, cry: -8};
  const headTilt = pose => pose
    ? `<g transform="translate(0 ${pose === 'cry' ? 6 : 0}) rotate(${lean[pose]} 50 58)">`
    : '<g>';

  function dog(mood, chapter, pose) {
    return path('M37 75Q22 74 15 63L14 68L11 67Q8 87 36 86Z',gold)
      + paint('M12 70Q15 81 32 81L33 85Q11 85 12 70',nut)
      + boots(gold,nut,pose)
      + (chapter === 'paris'
        ? (pose ? '' : path('M62 65Q71 65 75 77Q76 83 69 84L59 78Z',gold))
        // Sailor shirt and a cross-body satchel.
        + path('M37 56Q29 62 31 83Q48 91 70 83Q70 62 60 55Z',snow)
        + paint('M34 61H63L65 67Q50 71 34 68ZM32 72Q48 77 67 72L68 76Q49 81 32 76ZM32 80Q50 85 69 80V83Q50 90 32 83Z','#253c67')
        + path('M30 76L62 55L65 60L36 81Z','#aa5c2b',ink,1.2)
        + path('M26 77L41 75L44 88L28 91Z','#b7703b')
        + path('M25 77L41 74L42 81L27 84Z','#e89b49',ink,1.4)
        + path('M33 80H38V85H34Z','#ffdc72',ink,1.2)
        + (pose ? '' : path('M38 59Q32 55 29 64L27 72Q27 80 35 78L41 66Z',gold)
        + path('M30 60Q36 55 43 62L40 72L27 68Z',snow)
        + line('M29 65L40 68','#253c67',3))
        + scarf()
        : outfit(0,chapter,pose))
      + headTilt(pose)
      // Near and far ears are offset to turn the face to the right.
      + path('M65 20Q76 15 82 29Q94 46 82 54Q66 59 62 40Z','#d98745')
      + path('M25 36Q26 13 53 13Q76 12 79 36Q86 57 70 62Q54 69 34 60Q22 55 25 36Z',gold)
      + paint('M31 38Q36 59 64 61Q73 61 78 55Q68 67 44 63L32 58Z',nut)
      + paint('M38 49Q40 44 49 46Q61 39 69 45Q79 42 79 50Q77 65 57 63Q38 61 38 49Z',cream)
      + path('M34 24Q21 19 18 39L13 48L16 48Q14 59 24 60Q40 59 37 29', '#eaa151')
      + paint('M35 32Q32 54 19 56Q24 62 33 54Q38 50 35 32',nut)
      + paint('M20 42Q22 26 30 26Q25 29 24 36L25 34L22 42Z','#ffcd78')
      + (mood ? stickerFace(0,mood) :
        eye(48,38) + eye(72,37) + blush(43,46) + blush(76,45)
        + path('M55 50Q61 53 68 49Q68 60 62 60Q56 60 55 50Z','#922f38')
        + paint('M58 55Q62 53 66 55Q62 63 58 55','#ff8e8c')
        + line('M52 48Q56 54 62 48Q66 52 71 47')
        + paint('M56 44Q55 40 62 41Q68 40 67 44L62 48Q58 48 56 44',ink)
        + oval(60,42.6,1.8,.85,'#c6afaa')
        + line('M43 30L48 29M69 28L72 29','#a66432',1.4))
      // Beret, linen wrap or festival headband.
      + (chapter === 'paris'
        ? path('M39 10L37 6Q39 1 43 4L45 9Z','#ad2934')
        + path('M21 28Q19 15 39 10Q62 1 73 13L75 18L30 34Z','#cf2f39')
        + path('M17 30Q18 11 42 8Q66 2 72 15Q53 15 28 34Q17 38 17 30Z','#f74640')
        + paint('M18 29Q28 33 42 22L61 15Q43 20 27 34Q17 37 18 29','#ba2735')
        + paint('M23 24Q27 12 50 9L45 12L40 13L42 14L29 18Z','#ff9580')
        : headpiece(0,chapter)) + '</g>';
  }

  function cat(mood, chapter, pose) {
    return path('M32 79Q14 86 15 70Q10 63 7 72Q9 96 36 90Z',snow)
      + paint('M9 76Q15 88 31 84V89Q11 94 9 76',silver)
      + boots(snow,silver,pose)
      + (chapter === 'paris'
        ? path('M35 58Q28 72 32 85Q53 91 69 84Q72 73 63 57Z','#6dbcf6')
        + paint('M33 66L47 67Q41 83 55 86L33 84Z',blue)
        + (pose ? '' : path('M34 64L28 77Q28 86 37 82L43 69M62 67L68 81Q74 85 76 78Q73 66 67 63',snow))
        + line('M45 72L44 85M47 76L48 77M59 76L60 77',blue,2)
        + path('M37 61L46 71L54 65L61 70L65 60Z',snow)
        + oval(54,69,4,4,'#ffc24d',ink)
        + line('M54 70V72',ink,1.4)
        + line('M62 71L68 83M39 82Q52 85 66 82','#28477c',1.7)
        + oval(52,77,1.6,1.6,sun) + oval(52,82,1.6,1.6,sun)
        : outfit(1,chapter,pose))
      + headTilt(pose)
      + path('M19 36Q14 21 18 7Q20 3 39 18Q52 14 64 18Q74 7 82 6Q87 20 82 36L85 44L82 43Q83 64 51 65Q17 64 18 43L15 44Z',snow)
      + paint('M19 10Q17 33 26 39L24 34Q22 54 46 60Q68 66 80 50Q75 65 46 64Q18 63 19 42L17 43L20 35Z',silver)
      + paint('M22 13Q28 15 34 22L23 31ZM78 12L70 21L80 29Z','#ffb1ae')
      + (mood ? stickerFace(1,mood) :
        blush(33,46) + blush(74,46)
        + paint('M47 18Q51 17 56 18L53 20L52 25L50 21L48 24Z','#e7dee0')
        + line('M34 39Q39 32 45 39M63 39Q68 32 73 39',ink,2.5)
        + path('M50 49Q56 52 60 49Q59 58 55 58Q51 58 50 49Z','#ff9297',ink,1.6)
        + line('M46 47Q51 52 55 47Q59 51 64 47')
        + paint('M51 44Q54 42 58 44L55 47Z','#ac6264'))
      + line('M25 43L12 41M26 47L13 49M79 43L90 40M79 47L90 49','#755556',1.3)
      + (chapter === 'paris'
        ? '<g transform="translate(39 16) rotate(-18)">' + bow('#c9f0ff','#559de5','#2656a4') + '</g>'
        : headpiece(1,chapter)) + '</g>';
  }

  function fox(mood, chapter, pose) {
    return path('M37 74Q22 51 5 64Q15 65 15 79Q20 98 40 85Z',orange)
      + paint('M8 63Q16 64 16 79L22 72L21 77L26 69L29 73V65Q21 58 8 63Z',cream)
      + paint('M16 79Q24 87 36 79V86Q21 94 16 79','#cb5731')
      + boots('#683b32',ink,pose)
      + (chapter === 'paris'
        ? path('M35 57Q28 68 32 83L52 87L70 83Q70 68 61 58Z','#518859')
        + paint('M35 61L43 63L39 83L33 82Z','#355d44')
        + path('M39 63L49 81L60 64Z',cream)
        + (pose ? '' : path('M32 64Q25 68 27 80Q33 86 37 80L40 68L34 63ZM66 65L71 80Q77 81 78 75L74 63L68 62Z','#683b32')
        + paint('M29 73Q30 67 35 66Q31 70 31 76Z','#a96643'))
        + line('M47 68L48 75M62 77H66','#fab550',2)
        + path('M34 58Q45 68 68 58L68 65Q50 71 34 63Z','#ac293b')
        + line('M39 63L41 65M45 64L47 66M57 65L60 64',gilt,2.1)
        + path('M50 67L62 72L57 76Z',snow,'#73431a',1.2)
        + oval(51,80,1.6,1.6,sun)
        : outfit(2,chapter,pose))
      + headTilt(pose)
      + path('M22 34Q17 21 19 5L24 6L42 19Q54 14 65 20L82 6L86 6Q88 20 82 36L89 45L85 46L88 49Q57 77 20 52L14 48L19 47L13 41Z',orange)
      + paint('M21 8L26 10L25 13L30 12L27 19L21 24ZM84 8L84 24L78 20L77 16L74 14L80 12Z',ink)
      + paint('M25 14L36 23L27 30ZM81 14L72 23L80 30Z',cream)
      + paint('M16 42Q32 35 55 50Q75 36 84 41L87 44L83 46L86 49Q56 75 19 51L16 49L22 47Z',cream)
      + paint('M16 43L25 47L22 49Q51 68 80 53Q52 74 16 49L22 47Z','#ebbc83')
      + (mood ? stickerFace(2,mood) :
        blush(34,46) + blush(74,46)
        + paint('M24 38L37 33L35 36L38 35L35 38L32 37Z','#ffbb6a')
        + eye(42,38) + line('M63 39L72 35M64 39L71 39',ink,2.4)
        + line('M37 31L43 32M63 31L68 29','#99472b',1.6)
        + paint('M50 47Q49 44 55 45Q62 44 60 47L55 51Z',ink)
        + line('M49 52Q57 57 66 48'))
      + (chapter === 'paris'
        ? path('M42 11L40 7L45 4L48 9Z','#569860')
        + path('M26 29Q28 11 44 9Q62 5 73 24L38 31Z','#589758')
        + paint('M31 25Q33 14 46 11Q39 16 37 24Z','#a2cc6e')
        + line('M47 10Q56 12 58 22','#2a5b4a',1.4)
        + path('M31 28Q48 18 72 20Q91 23 76 28Q49 24 35 31Z','#87b958')
        : headpiece(2,chapter)) + '</g>';
  }

  function panda(mood, chapter, pose) {
    return boots(charcoal,ink,pose)
      + (chapter === 'paris'
        ? (pose ? '' : path('M38 62Q19 65 21 78Q23 83 33 78L66 76Q80 82 81 71Q79 66 63 59Z',charcoal))
        + path('M34 62Q28 72 33 84Q48 90 68 83Q72 72 64 61Z',snow)
        + paint('M36 65Q34 84 60 85Q43 88 34 83Q30 74 36 65',silver)
        + path('M34 63L39 62L53 80L63 61L68 63Q71 75 67 83L55 86L53 82L48 86L33 83Q31 70 34 63Z','#55387e')
        + line('M40 67L51 81M62 67L55 81','#ad8dd3',1.75)
        + line('M55 75L56 76M55 81L56 82',gilt,2)
        + '<g transform="translate(53 68) scale(.8)">' + bow('#dab8ff','#a074dc','#6d469b') + '</g>'
        : outfit(3,chapter,pose))
      + headTilt(pose)
      + oval(25,22,14,14,charcoal,ink) + oval(75,22,14,14,charcoal,ink)
      + paint('M13 22Q15 10 28 10L22 13L23 14ZM67 13Q78 5 85 19L77 13Z','#635f77')
      + path('M17 41Q16 12 49 11Q84 11 83 42Q83 64 51 65Q17 65 17 41Z',snow)
      + paint('M19 32Q22 61 57 61Q69 61 76 56Q68 66 39 63Q13 58 19 32',silver)
      + paint('M43 32Q47 35 42 42Q32 51 28 43Q26 37 34 32Q40 28 43 32M63 32Q58 35 65 42Q72 50 77 42Q78 36 71 32Q67 29 63 32Z',charcoal)
      + (mood ? stickerFace(3,mood) :
        line('M33 39Q36 33 40 37M65 37Q69 33 72 39',snow,2)
        + blush(30,49) + blush(76,48)
        + path('M46 48Q54 51 62 47Q60 60 54 59Q47 58 46 48Z','#9d4352')
        + paint('M49 54Q54 50 59 54Q54 62 49 54','#ff9298')
        + oval(53,43,4.2,2.8,ink))
      + (chapter === 'paris' ? '' : headpiece(3,chapter)) + '</g>'
      + (pose ? '' : path('M70 71Q85 67 81 57Q80 48 86 48Q96 45 94 58Q91 73 77 78',charcoal)
      + oval(88,56,3.8,3.4,'#eb9fb5')
      + oval(85,52,1,1.2,'#eb9fb5') + oval(89,51,1,1.2,'#eb9fb5'));
  }

  // Expression anchors are relative to each muzzle. Keep the hats and
  // whiskers as separate foreground layers, even in the close-up portraits.
  const expressions = {
    happy: ['translate', '0 0;0 -3;0 0;0 -1;0 0', .55],
    smug: ['rotate', '0 50 60;-6 50 60;-6 50 60;0 50 60', .85],
    angry: ['translate', '0 0;-2 1;2 1;-2 1;0 0', .22],
    shock: ['translate', '0 0;0 -3;0 2;0 0', .38],
    cry: ['rotate', '0 50 60;-3 50 60;3 50 60;0 50 60', .48],
    laugh: ['translate', '0 0;0 2;0 -2;0 0', .26]
  };
  function motion(type, values, duration, repeats = 2) {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? '' :
      `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${duration}s" repeatCount="${repeats}"/>`;
  }
  const sparkle = (x, y, scale) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">` +
    path('M0 -8L2 -2L7 0L2 2L0 8L-2 2L-7 0L-2 -2Z','#ffed61','#bc6c1b',1.3) + '</g>';
  const tear = (x,y) =>
    oval(x,y,3.3,4.1,'#5fcbfe','#317cab') + oval(x-.7,y-1.3,1.1,1.6,snow);
  const eyeAnchors = [[48,72],[39,68],[42,68],[37,68]];
  function stickerFace(id, mood) {
    const eyes = eyeAnchors[id];
    const cx = [61,55,55,53][id];
    const accent = id === 3 ? snow : ink;
    let face = blush(eyes[0]-4,46) + blush(eyes[1]+3,46);
    for (const [i,x] of eyes.entries()) {
      let bits = '';
      switch (mood) {
        case 'happy':
          bits = oval(0,0,5,6,ink) + path('M0 -5L1 -2L4 0L1 1L0 4L-1 1L-4 0L-1 -2Z','#ffe96c','none');
          break;
        case 'smug':
          bits = line('M-5 0Q0 1 5 -1',accent,2.7) +
            line('M-5 -5L2 -6',accent,1.6);
          break;
        case 'angry':
          bits = (id===3 ? oval(0,0,7,6,charcoal) : '') +
            oval(0,1,3,3,accent) + line('M-5 -4L5 0',accent,3);
          break;
        case 'shock':
          bits = oval(0,0,6.4,6.8,'#fff',ink)+oval(0,0,2.2,2.6,ink);
          break;
        case 'cry':
          bits = line('M-6 0Q-2 2 5 -2',accent,3) +
            '<g>'+ motion('translate','0 0;0 6;0 0',.68) +
            tear(-2,7)+tear(-4,15)+'</g>';
          break;
        case 'laugh':
          bits = line('M-5 -5L4 0L-5 4',accent,3.3);
          break;
      }
      face += `<g transform="translate(${x} 38) scale(${i ? -1 : 1} 1)">${bits}</g>`;
    }
    const nose = id===1 ? '#b26369' : ink;
    let mouth = oval(0,6,id===1?2.8:3.8,2.2,nose);
    switch (mood) {
      case 'happy':
        mouth += path('M-7 10Q0 13 7 10Q6 21 0 21Q-6 20 -7 10Z','#932f42') +
          paint('M-4 17Q0 13 4 17Q0 23 -4 17','#ff98a3');
        break;
      case 'smug':
        mouth += line('M-8 12Q-2 19 8 11Q10 8 12 12',ink,2.6);
        break;
      case 'angry':
        mouth += line('M-7 16L-3 13L0 15L3 13L7 16',ink,2.6);
        break;
      case 'shock':
        mouth += oval(0,16,4.8,6.3,'#702539',ink)+oval(0,19,3,2,'#ff98a3');
        break;
      case 'cry':
        mouth += path('M-9 19Q-8 10 0 11Q8 10 9 19Q0 17 -9 19Z','#d34e64');
        break;
      case 'laugh':
        mouth += path('M-11 9Q0 13 11 9Q8 23 0 23Q-9 23 -11 9Z','#902e42') +
          paint('M-7 18Q0 14 7 18Q0 26 -7 18','#ff8f9f');
        break;
    }
    return face + `<g transform="translate(${cx} 38)">${mouth}</g>`;
  }

  // Put the reaction symbols above hats and hair ornaments.
  function reaction(id,mood) {
    const eyes = eyeAnchors[id];
    switch (mood) {
      case 'happy':
        return sparkle(18,20,1.1)+sparkle(87,32,.86)+sparkle(25,9,.64);
      case 'smug':
        return sparkle(81,54,1.1);
      case 'angry':
        return path('M21 8Q22 15 29 15M29 21Q22 21 21 28M15 28Q15 21 8 21M8 15Q15 15 15 8','none',snow,6)
          + line('M21 8Q22 15 29 15M29 21Q22 21 21 28M15 28Q15 21 8 21M8 15Q15 15 15 8','#e71d28',3.8);
      case 'shock':
        return path('M12 6L24 5L21 24L16 24Z','#ffda4c',ink,2.2) + oval(19,30,3.5,3.5,'#ffda4c',ink);
      case 'cry':
        return line('M15 32L15 18M21 28L21 13M27 25L27 16','#485da3',3);
      case 'laugh':
        return tear(eyes[0]-9,42)+tear(eyes[1]+9,42) +
          line('M18 34L10 30M18 41L10 42M80 28L87 22M84 33L92 31','#c66314',3);
    }
  }

  // Event props sit in a paw, below the muzzle. Keep them off the smaller
  // portraits, which are also used as buttons when choosing an opponent.
  function keepsake(place,event) {
    const japan = place === 'japan', egypt = place === 'egypt';
    const accent = japan ? '#d92c4b' : egypt ? '#126392' : '#087957';
    const emblem = japan ? sakura(0,0,1.15,'#ffb4c4',gilt,'#a11f4a') :
      egypt ? jewel(0,0,0,.88) : sparkle(0,0,.90);
    if (event === 'summon') {
      return path('M-9 -12H9V12H-9Z',gilt) + paint('M-7 -10H7V10H-7Z','#205170') +
        path('M-5 -2C-5 -9 5 -9 5 -2Q5 2 2 3Q2 5 6 5Q-5 9 -5 -2Z','#89ede1',ink,1) +
        oval(-2,-2,1,1.4,ink) + oval(2,-2,1,1.4,ink) + sparkle(8,-11,.92);
    }
    if (event === 'chance') {
      // A choice of two cards.
      const card = path('M-8 -11H8V11H-8Z',accent) +
        line('M-5 -8H5M-5 8H5',sun,1.6) + emblem;
      return group(-5,-2,-17,.86,card) + group(4,0,12,.94,card);
    }
    if (event === 'fate') {
      if (japan) return path('M-7 -7L-9 -14M-1 -8V-15M4 -8L9 -13','none',bronze,3.7) +
        path('M-11 -10H11L10 11L-1 14L-10 11Z',accent) +
        line('M-9 -7H9M-8 8H8',gilt,2.1) + emblem;
      if (egypt) return path('M-13 -8L0 -15L13 -8V10H-13Z',gilt) +
        line('M-10 7H10M-10 -7L0 -12L10 -7',accent,1.7) + emblem;
      return oval(0,-3,13,13,'#80d7f4',ink) +
        paint('M-12 0Q-4 -3 1 1Q8 4 12 -2Q10 10 0 10Q-10 10 -12 0',snow) +
        path('M-10 7H10L14 12H-14Z','#dc3947') + sparkle(0,-4,1);
    }
    if (event === 'buy') {
      // A deed and seal. The chapter changes the crest and ribbon.
      return path('M-10 -12H10V12H-10Z',cream) +
        line('M-7 -8H7M-7 -4H6M-7 0H-2',bronze,1.5) +
        path('M0 6H9L10 16L4 13L-1 16Z',accent,ink,1.3) +
        oval(4,5,6.5,6.5,accent,ink) + group(4,5,0,.72,emblem);
    }
    if (event === 'upgrade' || event === 'build') {
      // A builder's mallet with a lacquered, lapis or enamel face.
      return path('M-2 -5H2V19H-2Z',gilt) +
        path('M-12 -13H12V1H-12Z',accent) +
        line('M-9 -12V0M9 -12V0',sun,2.3) + group(0,-6,0,.85,emblem);
    }
    if (event === 'rent') return oval(0,0,10,10,gilt,ink) +
      oval(0,0,7.3,7.3,bronze) + emblem;
    if (event === 'barrier') return path('M-10 7L-3 -13H3L10 7Z','#ff5a22') +
      line('M-4 -3H4M-6 4H6',snow,3) + path('M-12 7H12V11H-12Z',ink);
    if (event === 'gift' || event === 'swap') return path('M-11 -6H11V12H-11Z',accent) +
      path('M-13 -9H13V-3H-13Z','#dd424a') + line('M0 -9V11',gilt,4) +
      group(0,-9,0,.63,bow(sun,gilt,bronze));
    if (event === 'taxi') return path('M-11 -11H11V11H-11Z',snow) +
      oval(0,0,3.6,3.6,'#e52239') + oval(-6,-6,2.4,2.4,ink) + oval(6,6,2.4,2.4,ink);
    if (event === 'shield') return path('M0 -12L12 -7Q12 8 0 14Q-12 8 -12 -7Z',accent) +
      line('M-9 -6L0 -9L9 -6',gilt,2) + emblem;
    return '';
  }

  function hand(id,x,y,open) {
    return oval(x,y,6.55,6.4,paw[id],ink) +
      (open ? oval(x,y+.9,3.6,2.8,'#ef8992') + oval(x-2.8,y-2.6,1.4,1.5,'#ef8992') +
        oval(x+.3,y-3.5,1.35,1.4,'#ef8992') + oval(x+3.1,y-2.4,1.35,1.5,'#ef8992')
        : line(`M${x-2} ${y+5}v-2m4 2v-2`,ink,1.1));
  }

  // One arm is defined by the shoulder, elbow and paw centre. A bent elbow
  // gives each reaction its own silhouette even with animation disabled.
  function arm(id,place,right,x,y,ex,ey,open=false) {
    const long = place === 'japan';
    const sleeve = long ? silk[id][0] : place === 'egypt' ? snow :
      ['#f8f3e1','#68adf1','#488d57','#655289'][id];
    const trim = long || place === 'egypt' ? gilt : ['#22396c',blue,gilt,'#bfa6fb'][id];
    const root = right ? 66 : 34;
    const elbow = `M${root} 68L${ex} ${ey}`;
    const limb = elbow + `L${x} ${y}`;
    const angle = Math.atan2(ey-68,ex-root)*180/Math.PI;
    return line(limb,ink,13.5) + line(limb,paw[id],10) +
      line(elbow,ink,long ? 16.6 : 14.5) + line(elbow,sleeve,long ? 13 : 11) +
      group(ex,ey,angle,1,line('M2 -5V5',trim,2.1)) +
      (long ? sakura((root+ex)/2,(68+ey)/2,.58,silk[id][5],gilt) : '') +
      hand(id,x,y,open);
  }

  function gesture(id,place,mood,event) {
    const left = (...args) => arm(id,place,false,...args);
    const right = (...args) => arm(id,place,true,...args);
    const prop = keepsake(place,event);
    switch (event) {
      case 'summon':
        return left(16,54,20,72,true) + right(84,58,79,71) +
          group(86,49,-9,1,prop) + hand(id,83,59);
      case 'summoned':
        return left(43,73,29,77) + right(88,43,81,62,true) +
          line('M92 31L95 25M82 30V24',bronze,2.3);
      case 'shield':
      case 'chance':
        return left(44,66,27,76) + right(80,76,80,71) +
          group(84,65,9,.94,prop) + hand(id,79,74);
      case 'gift':
      case 'swap':
      case 'fate':
        return left(39,78,22,78) + right(64,78,78,78) +
          group(51,82,0,1,prop) + hand(id,38,80) + hand(id,64,80);
      case 'barrier':
      case 'buy':
        return right(66,80,78,76) + left(21,78,24,74) +
          group(16,65,-13,1.01,prop) + hand(id,21,77);
      case 'upgrade':
      case 'build':
        return left(15,53,19,65,true) + right(81,71,72,74) +
          group(83,60,14,.93,prop) + hand(id,81,72);
      case 'taxi':
      case 'rent':
        return left(33,81,22,76) + right(82,77,76,76) +
          group(85,65,4,1,prop) + hand(id,83,78);
    }
    switch (mood) {
      case 'happy':
        return left(17,80,21,72) +
          '<g>' + motion('rotate','0 66 68;9 66 68;-4 66 68;0 66 68',.34) +
          right(90,44,83,62,true) + '</g>';
      case 'smug':
        return right(43,74,73,77) + left(62,71,27,79);
      case 'angry':
        return left(36,81,18,76) + right(64,81,82,76);
      case 'shock':
        return left(10,41,16,62,true) + right(90,41,84,62,true);
      case 'cry':
        return left(23,88,24,77) + right(77,88,76,77);
      case 'laugh':
        return left(15,47,19,63,true) + right(52,77,74,77);
    }
  }

  // Each exchange has one line per character in seating order.
  const quips = {
    buy: [
      ['這裡離麵包店好近，汪！','I can smell the bakery from here!'],
      ['這片巴黎陽光，本喵包了。','This patch of Paris sunshine is mine.'],
      ['地契比聖誕卡還討喜。','A deed beats a Christmas card.'],
      ['空地到手！來堆雪熊。','My own lot! Time for a snow panda.']
    ],
    chance: [
      ['兩個聖誕襪，挑哪個？','Two stockings! Which do I sniff?'],
      ['兩條路，哪條有暖爐？','Which path leads to a fireplace?'],
      ['聖誕老人也出選擇題？','Even Santa gives pop quizzes?'],
      ['可以邊吃可麗餅邊選嗎？','Can I have a crêpe while I think?']
    ],
    fate: [
      ['聖誕老人看過我的乖狗證嗎？','Has Santa seen my good dog badge?'],
      ['拆吧，本喵不怕驚喜。','Unwrap it. I can handle surprises.'],
      ['讓巴黎的鐘聲來揭曉吧。','Let the bells of Paris decide.'],
      ['希望雪橇送來的是宵夜。','Please let that sleigh carry snacks.']
    ],
    fizzle: [
      ['倒楣鬼把我的道具凍住了！','Jinx froze my gear solid!'],
      ['倒楣鬼，這筆帳我記下了。','Jinx, you owe me one.'],
      ['居然栽在倒楣鬼手上。','Outfoxed by Jinx. Unbelievable.'],
      ['道具也想放聖誕假？','My gear’s on holiday too?']
    ],
    release: [
      ['放風！聖誕市集還開著吧？','I’m out! Is the market still open?'],
      ['終於能上屋頂看雪了。','Back to my snowy rooftop.'],
      ['重返巴黎，繼續做生意！','Back in business in Paris!'],
      ['出來啦！誰有熱可可？','Freedom! Who’s got hot cocoa?']
    ],
    redlight: [
      ['紅燈比我的帽子還亮！','That light’s brighter than my beret!'],
      ['我以為是聖誕燈泡！','I thought it was a Christmas light!'],
      ['連號誌都穿紅的。','Even the lights are dressed in red.'],
      ['紅燈？想吃草莓了。','Red lights make me crave berries.']
    ],
    barrier: [
      ['坐下！我是說後面那位。','Sit! I meant the one behind me.'],
      ['借過？我偏要躺這裡。','Move? I just got comfy.'],
      ['此路施工，工期看心情。','Road closed until I say so.'],
      ['封路施工，我要鋪床了。','Road closed. Bedtime.']
    ],
    blocked: [
      ['誰叫我停？我好乖喔。','Who said stay? I stayed!'],
      ['居然敢攔本喵的路？','You dare block a cat?'],
      ['精算半天，少算一根。','I forgot to count that cone.'],
      ['剛好，站著睡一下。','Perfect. A standing nap.']
    ],
    taxi: [
      ['乖骰子，聽口令！','Good dice! Roll over!'],
      ['骰子也得聽本喵的。','Even the dice obey me.'],
      ['每一步都算好了。','I’ve counted every step.'],
      ['遙控器拿來，我躺著擲。','I roll from my hammock.']
    ],
    sweep: [
      ['掃完有肉乾嗎？','Do I get a treat for this?'],
      ['掃完了，換你吸貓毛。','Your turn to vacuum the fur.'],
      ['連腳印都掃乾淨了。','Not a pawprint left.'],
      ['掃把是竹子做的嗎？','Is this broom edible?']
    ],
    bail: [
      ['放風囉！誰帶球了？','I’m out! Who’s got a ball?'],
      ['門開著，我才想出來。','An open door? Now I’ll leave.'],
      ['就說我有留一手。','Always keep a plan B.'],
      ['自由的味道像竹筍。','Freedom smells like bamboo.']
    ],
    shield: [
      ['省下的都買肉乾！','More money for treats!'],
      ['租金？喵一聲抵過了。','One meow covers the rent.'],
      ['房東，這筆請劃掉。','Cross that off my tab.'],
      ['免租！晚餐加一筍！','Rent-free! Extra bamboo!']
    ],
    reverse: [
      ['等等，我的球在後面！','Wait! My ball’s back there!'],
      ['走回去，我沒蹭到那根柱子。','Missed a post to rub against.'],
      ['這叫戰術性回頭。','A tactical U-turn.'],
      ['回頭找剛剛那家甜點。','Back to that pastry shop.']
    ],
    flight: [
      ['耳朵張開，準備起飛！','Ears out for takeoff!'],
      ['巴黎的屋頂歸我了。','I call dibs on the rooftops.'],
      ['地圖上的直線最好走。','I prefer a straight line.'],
      ['機上餐幾點送？','When’s the in-flight meal?']
    ],
    gift: [
      ['我聞得出來，有驚喜！','I smell a surprise!'],
      ['禮物給你，盒子歸我。','Keep it. I want the box.'],
      ['免費？我再讀一次小字。','Free? Let me read the fine print.'],
      ['搖起來有點像餅乾。','It rattles like biscuits.']
    ],
    luck: [
      ['我尾巴搖到快起飛了！','My tail’s ready for takeoff!'],
      ['果然招財還是要靠貓。','Lucky cats do exist.'],
      ['運氣也在我的計畫裡。','Luck was part of the plan.'],
      ['躺著也能走運耶。','Good luck found my hammock.']
    ],
    keeper: [
      ['守護神！一起巡街嗎？','Hearthkeeper! Walkies?'],
      ['守護神，屋頂歸我巡喔。','I’ll take the rooftops, Keeper.'],
      ['守護神也看好這區？','You like this district too, Keeper?'],
      ['守護神值班，我補眠。','Keeper’s on duty. Nap time!']
    ],
    upgrade: [
      ['免費升級！狗窩也有份？','Free upgrade! My kennel too?'],
      ['沒花半毛，窗台更高了！','A higher perch, free of charge!'],
      ['升一級，神明買單！','Up one level on the Keeper’s tab!'],
      ['睡醒白賺一級！','One nap, one free upgrade!']
    ],
    landmark: [
      ['飯店變地標！快幫我拍照！','My hotel’s a landmark! Say cheese!'],
      ['巴黎新地標，本喵的貓跳台。','Paris’s newest landmark? My cat tree.'],
      ['飯店升地標，成本零元！','One hotel, one landmark, zero cost!'],
      ['我的午睡地點變地標了！','My napping spot’s a landmark!']
    ],
    summon: [
      ['鈴鐺一響，神靈就跟我跑！','Jingle, jingle! Come run with me!'],
      ['本喵的窗台還有一個位子。','Room for one more on my windowsill.'],
      ['鐵塔亮燈了，跟我走吧！','The tower’s all lit up. Follow me!'],
      ['可麗餅分你一半，一起走吧。','Come along! I’ll split my crêpe.']
    ],
    summoned: [
      ['欸！雪地裡只剩我的腳印？','Hey! Just my paw prints in the snow?'],
      ['喵？說好一起窩壁爐邊的！','But I saved you a spot by the fire!'],
      ['神靈也有聖誕假期？','Spirits get Christmas off?'],
      ['我才剛倒好兩杯熱可可。','I just poured two hot chocolates.']
    ],
    transfer: [
      ['接好！我叼了隻倒楣鬼來！','Catch! I fetched you a Jinx!'],
      ['喵，倒楣鬼寄你家了。','Meow! I mailed you a Jinx.'],
      ['倒楣鬼一隻，恕不退貨。','One Jinx. All sales final.'],
      ['倒楣鬼外送，免運喔！','One Jinx with free delivery!']
    ],
    receive: [
      ['我要接的是球啦！','I wanted to catch a BALL!'],
      ['箱子留下，裡面那隻帶走！','I’ll keep the box. Take it back!'],
      ['收到了，你的名字也記下了。','Noted. You’re on my list.'],
      ['我點的是竹筍欸！','I ordered bamboo shoots!']
    ],
    swap: [
      ['交換玩具！我的還有點濕。','Toy swap! Mine’s still a bit wet.'],
      ['我的給你，你的歸本喵。','You get mine. I get yours. Meow.'],
      ['一換一，誰賺就別細算了。','Even trade! Don’t do the math.'],
      ['交換禮物！我替你拆好了。','Gift swap! I unwrapped yours.']
    ],
    swapped: [
      ['咦？我那個有咬痕才對呀。','Huh? Mine had teeth marks.'],
      ['尾巴動一下就算我答應？','One tail flick counts as a yes?'],
      ['等等，誰替我簽的約？','Wait. Who signed on my behalf?'],
      ['我打個盹就換完了？','Did we trade while I was asleep?']
    ],
    steal: [
      ['我叼走囉！來追我呀！','Got it! Catch me if you can!'],
      ['爪子一勾，這件歸我。','One little swipe and it’s mine.'],
      ['你少一件，我多一件，帳平了。','You lose one, I gain one. Balanced!'],
      ['順手拿一件，當宵夜。','I took one for a midnight snack.']
    ],
    stolen: [
      ['還來！那是我最愛的！','Drop it! That was my favorite!'],
      ['哈！上面有我的毛，是贓物！','My fur’s on it. That’s evidence!'],
      ['你上頭條了，巴黎怪盜。','You made the headlines, Paris Prowler!'],
      ['難怪背包變輕了……','So that’s why my bag feels lighter…']
    ],
    jinx: [
      ['我沒叫牠跟我回家呀！','I didn’t say “follow me”!'],
      ['倒楣鬼，別踩我尾巴！','Jinx, get off my tail!'],
      ['這項風險誰核准的？','Who signed off on this risk?'],
      ['連午覺都夢到帳單。','Even my dreams have bills.']
    ],
    jail: [
      ['我明明是乖狗狗！','But I’m a good dog!'],
      ['這個紙箱怎麼有鐵窗？','Why does this box have bars?'],
      ['我要打給我的律師。','Get my lawyer on the line.'],
      ['包吃包住？有枕頭嗎？','Room and board? Pillow too?']
    ],
    rent: [
      ['房租叼回來了！','I fetched the rent!'],
      ['租金到帳，繼續曬太陽。','Rent’s in. Back to sunbathing.'],
      ['謝謝惠顧，歡迎迷路。','Thanks! Get lost here again.'],
      ['翻個身就收到租金了。','I earned rent in my sleep.']
    ],
    fee: [
      ['我的零食錢跑掉了！','There goes my treat fund!'],
      ['可以用肉球蓋章賒帳嗎？','Can I leave a pawprint IOU?'],
      ['誰把這筆藏在小字裡？','Who hid that in the fine print?'],
      ['這下只能吃半根竹筍。','Down to half a bamboo shoot.']
    ],
    build: [
      ['門口要裝狗狗門喔！','Don’t forget the dog door!'],
      ['窗台留給我曬肚皮。','That sunny sill is mine.'],
      ['每塊磚都得替我賺錢。','Every brick earns its keep.'],
      ['每層都要有吊床。','A hammock on every floor.']
    ]
  };

  const egyptQuips = {
    buy: [
      ['這裡夠我埋一百根骨頭！','Room to bury a hundred bones!'],
      ['這塊地曬得剛剛好。','A sunbeam with my name on it.'],
      ['地契收進開羅的金庫。','Another deed for my Cairo vault.'],
      ['棗椰樹下的陰影歸我。','I call dibs on the date palm shade.']
    ],
    build: [
      ['泥磚上留個肉球印！','A pawprint in every mud brick!'],
      ['窗台記得朝著金字塔。','A window with a pyramid view, please.'],
      ['露臺賞星，房價再加一點。','A starry terrace earns a premium.'],
      ['屋頂要能躺著看沙丘。','I need a rooftop bed facing the dunes.']
    ],
    upgrade: [
      ['守護神幫我搬好磚了！','The Keeper hauled my bricks for free!'],
      ['免費升級！多了一層曬台。','A free sun deck? Purrfect.'],
      ['一粒沙都沒花就升級了！','An upgrade for less than a grain of sand!'],
      ['打個盹，守護神就蓋好了。','The Keeper built it during my nap.']
    ],
    landmark: [
      ['地標揭幕！駱駝也來合照！','My landmark’s open! Camels, say cheese!'],
      ['全埃及最高的貓跳台！','Egypt’s tallest cat tree!'],
      ['這次連地圖都要印上我的名字。','Now my name goes on the map.'],
      ['遠遠就找得到午睡基地了！','You can spot my nap HQ for miles!']
    ],
    rent: [
      ['沙地上有腳印，就有收入！','Pawprints in the sand mean payday!'],
      ['房租收到了，回去曬太陽。','Rent’s in. Back to the sun.'],
      ['歡迎光臨，駱駝停外面喔。','Thanks! Please park your camel outside.'],
      ['這筆剛好買一籃椰棗。','That’ll buy a basket of dates.']
    ],
    fee: [
      ['我的錢像沙子一樣溜走了！','My coins slipped away like sand!'],
      ['繳完租金，只剩貓砂。','Paid the rent. All I have left is sand.'],
      ['開羅市集還能殺價，這裡不行？','I can haggle in Cairo. Why not here?'],
      ['這帳單比金字塔還高。','A bill taller than a pyramid!']
    ],
    chance: [
      ['兩條駱駝腳印，追哪條？','Two camel tracks! Which do I follow?'],
      ['兩只寶箱，哪個躺起來舒服？','Which chest makes a better bed?'],
      ['容我先看懂這兩行象形文字。','Let me read both sets of hieroglyphs.'],
      ['選之前可以喝杯薄荷茶嗎？','Mint tea while I choose?']
    ],
    fate: [
      ['這卷紙莎草聞起來好神祕！','This papyrus smells mysterious!'],
      ['獅身人面像，給點暗示嘛。','A little hint, Sphinx?'],
      ['沙漏見底，翻牌吧。','The hourglass is empty. Flip it!'],
      ['拜託別又是沙塵暴。','Please, no more sandstorms.']
    ],
    barrier: [
      ['路障插好！駱駝也得停。','Cone planted! Even camels must stop.'],
      ['此處曬貓，禁止通行。','Cat sunbathing. Road closed.'],
      ['過沙丘之前，請先停步。','Mandatory stop before the dunes.'],
      ['幫我的椰棗攤留個位。','Saving room for my date stand.']
    ],
    blocked: [
      ['我以為是小金字塔！','I thought it was a tiny pyramid!'],
      ['誰在我的沙地插這個？','Who planted that in my sand?'],
      ['商隊今天提前收工。','Caravan’s calling it a day.'],
      ['好耶，躲進棕櫚樹下。','Great! A break under the palms.']
    ],
    taxi: [
      ['骰子，跟著沙地腳印走！','Dice, follow those tracks!'],
      ['本喵知道哪塊磚最暖。','I know which brick is warmest.'],
      ['沙丘起伏也算進去了。','I accounted for every dune.'],
      ['算好步數就不怕熱了。','No wasted steps in this heat!']
    ],
    sweep: [
      ['沙掃完了，風先別吹！','Sand’s gone! No wind, please.'],
      ['掃掉路障，沙留著給我。','Clear the road. Keep the sand.'],
      ['商隊可以繼續上路了。','The caravan can move on.'],
      ['掃過一整座沙丘，好累。','Sweeping a dune wears you out.']
    ],
    bail: [
      ['出獄券！我能繼續挖沙了！','My pass! Back to digging in the sand!'],
      ['鐵窗哪有屋頂涼快。','Rooftops beat prison bars.'],
      ['這張券可比黃金好用。','This pass beats gold.'],
      ['放我出去吃烤餅！','Let me out for flatbread!']
    ],
    shield: [
      ['省下租金，買條新頭巾！','Rent saved! New head wrap!'],
      ['免租券，我最愛的紙莎草。','My favorite papyrus? A rent pass.'],
      ['沙漠通行，分文不付。','Across the desert, toll-free.'],
      ['省一筆，椰棗加倍。','No rent. Double dates!']
    ],
    reverse: [
      ['回去找我埋在沙裡的球！','Back for the ball I buried!'],
      ['那邊的石階比較暖。','The steps back there are warmer.'],
      ['商隊掉頭，換條商路。','Turn the caravan around!'],
      ['剛才聞到烤餅，回頭！','I smelled flatbread. Turn back!']
    ],
    flight: [
      ['耳朵張開，飛越金字塔！','Ears out! Over the pyramids!'],
      ['老城的屋頂都歸我了。','I call dibs on the old city’s rooftops.'],
      ['走空路，沙丘不擋路。','No dunes to dodge up here.'],
      ['從空中看沙丘像麵包耶。','The dunes look like buns from here.']
    ],
    gift: [
      ['寶箱就在沙子底下！','Treasure under the sand!'],
      ['寶物給你，金盒子歸我。','Keep the treasure. I want the gold box.'],
      ['看看商隊捎來什麼。','Let’s see what the caravan brought.'],
      ['裡面會有椰棗餅嗎？','Any date cookies inside?']
    ],
    luck: [
      ['沙地上踩出幸運腳印啦！','Lucky pawprints in the sand!'],
      ['招財貓也愛埃及的陽光。','Lucky cats love the Egyptian sun.'],
      ['運氣比黃金還搶手。','Luck sells faster than gold.'],
      ['躺在沙丘上也能走運。','Lucky, even on a dune.']
    ],
    keeper: [
      ['守護神，來挖地基吧！','Keeper, let’s dig those foundations!'],
      ['守護神看家，我巡屋頂。','Keeper’s home. I’ll scout the roofs.'],
      ['守護神，帶了泥磚嗎？','Got the mud bricks, Keeper?'],
      ['守護神，蓋好再叫我。','Wake me when it’s done, Keeper.']
    ],
    summon: [
      ['神靈，來比賽滑沙！','Hey, spirit! Race you down the dune!'],
      ['神靈，來屋頂吹涼風吧。','Join me on the roof for a breeze.'],
      ['商隊要出發了，還缺個嚮導！','My caravan needs a guide!'],
      ['神靈，來樹蔭下吃椰棗。','Join me for dates in the shade!']
    ],
    summoned: [
      ['汪？沙丘上那個是海市蜃樓？','Was that a mirage on the dune?'],
      ['連神靈都比本喵溜得快！','Even spirits sneak off faster than me!'],
      ['兩張駱駝票，現在怎麼辦？','What do I do with two camel tickets?'],
      ['只剩我跟獅身人面像了。','Just me and the Sphinx now.']
    ],
    transfer: [
      ['倒楣鬼快遞，駱駝到府！','Jinx delivery by camel!'],
      ['倒楣鬼換個屋頂曬太陽吧。','Jinx needs a sunnier rooftop.'],
      ['倒楣鬼出貨，恕不議價。','One Jinx. No haggling.'],
      ['送隻倒楣鬼陪你數沙子。','Jinx can count sand with you.']
    ],
    receive: [
      ['我訂的駱駝怎麼變成倒楣鬼？','Who swapped my camel for Jinx?'],
      ['帶走倒楣鬼，留下坐墊。','Take Jinx. Leave the cushion.'],
      ['倒楣鬼？我要找商隊退貨。','Jinx? Send it back to the caravan!'],
      ['我的椰棗怎麼變倒楣鬼了？','How did my dates turn into Jinx?']
    ],
    swap: [
      ['換個玩具！上面只有一點沙。','Toy swap! Just a little sandy.'],
      ['交換成功，收據留給我磨爪。','Trade done. I’ll shred the receipt.'],
      ['開羅市集就這樣以物易物。','That’s how we barter in Cairo.'],
      ['交換完，喝杯薄荷茶吧。','A fair swap. Mint tea?']
    ],
    swapped: [
      ['剛剛那個還沾著我的沙！','That one still had my sand on it!'],
      ['這是市集新規矩？','New rule at the bazaar?'],
      ['換太快了，還沒殺價！','Wait! We didn’t haggle!'],
      ['我才低頭喝口茶耶。','I only looked down for a sip.']
    ],
    steal: [
      ['叼到了！追著沙地腳印來吧！','Got it! Follow my tracks!'],
      ['沙地無聲，爪子也無聲。','Paws as silent as the sand.'],
      ['商隊盤點少一件囉。','Your caravan’s one item short.'],
      ['我先拿去樹蔭下保管。','I’ll keep it safe in the shade.']
    ],
    stolen: [
      ['沙地有腳印，別想跑！','I can track you in the sand!'],
      ['沙塵才剛散，道具就沒了！','The dust cleared. My gear vanished!'],
      ['沙漠怪盜，你上頭條了。','You made the news, Desert Prowler!'],
      ['我明明壓在坐墊底下！','I put it under my cushion!']
    ],
    fizzle: [
      ['道具卡沙了！','Sand in the gears!'],
      ['倒楣鬼，快把沙吐出來。','Jinx! Spit out that sand.'],
      ['沙塵害我失手了。','Foiled by dust.'],
      ['道具被太陽曬昏了。','My gear’s got heatstroke.']
    ],
    jinx: [
      ['誰把倒楣鬼從沙裡挖出來的？','Who dug Jinx out of the sand?'],
      ['倒楣鬼，別佔我的曬台。','Jinx, off my sun deck.'],
      ['倒楣鬼比沙塵還難甩。','Jinx sticks like desert dust.'],
      ['連椰棗都吃到籽。','I bit into a date pit.']
    ],
    jail: [
      ['我只是在沙地挖個洞！','I only dug one little hole!'],
      ['這扇窗看不到金字塔！','No pyramid view from this cell!'],
      ['讓我找開羅的律師。','Get my Cairo lawyer.'],
      ['牢房有遮陽棚嗎？','Any shade in this cell?']
    ],
    release: [
      ['沙丘，我回來了！','Dunes, here I come!'],
      ['終於能去石階上曬太陽了。','Back to my sunny steps.'],
      ['開羅的生意不能等！','Business in Cairo won’t wait!'],
      ['牢外的烤餅真香。','Freedom smells like flatbread.']
    ],
    redlight: [
      ['紅燈！我的尾巴也要停嗎？','Red! Does my tail have to stop too?'],
      ['紅燈照得沙子好暖。','That red glow looks warm.'],
      ['開羅的號誌果然很忙。','Busy lights in Cairo!'],
      ['紅燈像顆大椰棗。','That light looks like a date.']
    ]
  };

  const japanQuips = {
    buy: [
      ['這塊地，春天要種滿櫻花！','I’m planting cherry trees here!'],
      ['本喵在這裡開招財貓分店。','A new branch for this lucky cat!'],
      ['地契蓋章，大阪商人都點頭。','Even Osaka’s merchants approve.'],
      ['這裡鋪張榻榻米就能睡了。','Just add tatami and it’s nap time.']
    ],
    build: [
      ['門口幫我掛個肉球燈籠！','A pawprint lantern by the door!'],
      ['屋簷要能坐著看夜櫻。','I need a perch for blossom viewing.'],
      ['一樓賣茶，樓上收租。','Tea downstairs, rent upstairs.'],
      ['房間裡可以放暖桌嗎？','Can we fit a heated kotatsu?']
    ],
    upgrade: [
      ['守護神連拉門都裝好了！','The Keeper even fitted sliding doors!'],
      ['免費多一層，賞櫻第一排！','Free upgrade! Blossom views at last!'],
      ['守護神出錢，我掛暖簾。','The Keeper pays. I’ll hang the noren.'],
      ['一壺茶還沒喝完就升級了。','An upgrade before my tea got cold!']
    ],
    landmark: [
      ['我的地標也要出紀念章！','My landmark needs a souvenir stamp!'],
      ['這高度，看煙火剛剛好。','Perfect height for fireworks.'],
      ['觀光手冊封面，幫我留著。','Save me the guidebook cover.'],
      ['這麼高，午睡會不會碰到雲？','Can I nap in the clouds up here?']
    ],
    rent: [
      ['收到錢啦！去買花見糰子！','Payday! Let’s get some dango!'],
      ['招財貓今天也有業績。','Another sale for the lucky cat.'],
      ['謝謝惠顧，歡迎再來賞櫻。','Thanks! Come back for the blossoms.'],
      ['剛好夠我加點一碗抹茶冰。','Just enough for a matcha sundae.']
    ],
    fee: [
      ['我只顧著追花瓣，忘了看價錢！','I chased petals and missed the price!'],
      ['踩兩片櫻花也要收費？','You charge per petal now?'],
      ['這筆比東京車票還貴。','That costs more than a ticket to Tokyo.'],
      ['我的章魚燒從八顆變四顆了。','There goes half my takoyaki order.']
    ],
    chance: [
      ['兩個福袋！讓我先聞一聞。','Two lucky bags! Let me sniff first.'],
      ['讓本喵的肉球來選。','The paw will decide.'],
      ['這次要看籤，還是看算盤？','Read my fortune or do the math?'],
      ['選左邊，還是拿筷子抽籤？','Pick left or draw chopsticks?']
    ],
    fate: [
      ['籤筒在響！該不會是大吉吧？','Hear that rattle? Big luck, maybe?'],
      ['本喵的運勢，翻開來瞧瞧。','Time to read my fortune.'],
      ['這支籤我可沒偷看。','I didn’t peek at this one.'],
      ['等我嚥下糰子再揭曉。','Let me swallow my dango first.']
    ],
    barrier: [
      ['賞櫻野餐，這裡先停一下！','Stop here for a blossom picnic!'],
      ['本喵要在這裡接花瓣。','Petal-catching zone. Paws off.'],
      ['封路一天，借給祭典遊行。','Festival parade! Street closed.'],
      ['先擋一下，我要鋪野餐墊。','Hold traffic. I need picnic space.']
    ],
    blocked: [
      ['我還以為是祭典的路標！','I thought it was a festival sign!'],
      ['誰擋住本喵的賞櫻位？','Who blocked my blossom view?'],
      ['精算半天，漏算了祭典封路。','I forgot the festival road closures.'],
      ['那就停下來泡茶吧。','Fine. Time to brew some tea.']
    ],
    taxi: [
      ['骰子乖，數著花瓣往前走！','Good dice! Count those petals.'],
      ['本喵比東京電車還準時。','I’m as punctual as a Tokyo train.'],
      ['每一步都排進時刻表了。','Every step is on my timetable.'],
      ['別多走，木屐有點重。','No detours. These clogs are heavy.']
    ],
    sweep: [
      ['路障掃掉，櫻花留下！','Clear the road. Keep the petals!'],
      ['掃完這一條，換你撿貓毛。','I swept. You can pick up the fur.'],
      ['連鹿蹄印都掃乾淨了。','Even the hoofprints are gone.'],
      ['竹掃帚用完可以啃嗎？','Can I snack on this bamboo broom?']
    ],
    bail: [
      ['出獄券！趕得上賞夜櫻！','Out in time for the night blossoms!'],
      ['鐵門像紙門一樣輕鬆開！','Iron doors slide like paper!'],
      ['這張券可比御守還靈。','This pass beats a lucky charm.'],
      ['自由啦！搭末班車吃拉麵。','Last train to ramen, here I come!']
    ],
    shield: [
      ['免租！糰子錢保住啦！','No rent! My dango fund is safe!'],
      ['紙券一張，抵過九條命。','This pass is worth all nine lives.'],
      ['請蓋個免租紀念章。','Stamp my pass, rent-free.'],
      ['節省的旅費換成抹茶蛋糕。','My savings go straight to matcha cake.']
    ],
    reverse: [
      ['回頭！剛剛的鹿跟我鞠躬！','Turn back! That deer bowed to me!'],
      ['剛才的暖簾還沒鑽過。','I missed a shop curtain to sneak under.'],
      ['改搭反方向的環狀線。','Switching to the other loop train.'],
      ['回去買剛才那盒車站便當。','Back for that station bento.']
    ],
    flight: [
      ['追著櫻花飛，耳朵借我當翅膀！','Ears up! Flying with the petals!'],
      ['飛過京都的屋瓦，真美。','Kyoto’s tiled roofs look lovely below.'],
      ['這趟航班連新幹線也追不上。','Even the bullet train can’t catch this flight!'],
      ['睡醒就能到，這張票真好。','A ticket straight to nap time.']
    ],
    gift: [
      ['這包是奈良的鹿仙貝嗎？','Deer crackers from Nara?'],
      ['福袋拆完，我鑽進去喔。','I’ll curl up in the empty lucky bag.'],
      ['來看看大阪商店街送了什麼。','A gift from Osaka’s shopping arcade!'],
      ['搖起來像整盒仙貝。','Sounds like a box of rice crackers.']
    ],
    luck: [
      ['櫻花落在鼻子上，好運來啦！','A petal on my nose! Good luck!'],
      ['今天換幸運女神替我招財。','Lady Luck’s waving her paw for me.'],
      ['這趟連御守都不用買了。','No need for a lucky charm today.'],
      ['抽到大吉，翻身繼續睡。','Great fortune. Back to sleep.']
    ],
    keeper: [
      ['守護神，來幫我掛燈籠！','Keeper! Help me hang the lanterns!'],
      ['守護神看家，我去看夜櫻。','Keeper’s home. Off to see the blooms!'],
      ['看來守護神也喜歡町家。','The Keeper likes townhouses too.'],
      ['守護神來了，我去泡溫泉。','The Keeper’s here. Time for a hot spring.']
    ],
    summon: [
      ['神靈，賞櫻的位子我占好啦！','I saved us a spot under the blossoms!'],
      ['神靈，跟本喵去看夜櫻。','Come see the cherry blossoms by moonlight.'],
      ['鳥居這邊！我帶路。','Over here by the shrine gate!'],
      ['帶了兩顆飯糰，缺個旅伴。','Two rice balls, one spare seat!']
    ],
    summoned: [
      ['等等！賞櫻墊還沒收啊！','Wait! Help me fold the picnic mat!'],
      ['咦？只剩櫻花陪本喵了。','Just the petals to keep me company.'],
      ['神靈比特快車還準時走！','Right on time, just like the express!'],
      ['多一份糰子？那我就不客氣了。','Extra dumplings? Don’t mind if I do.']
    ],
    transfer: [
      ['倒楣鬼搭上你的特快車囉！','Jinx is on your express train!'],
      ['倒楣鬼改住你家榻榻米。','Jinx is moving onto your tatami.'],
      ['倒楣鬼快遞，今天保證送到。','Same-day delivery. One Jinx!'],
      ['附送倒楣鬼，便當我留下。','You get Jinx. I keep the bento.']
    ],
    receive: [
      ['我的飛盤怎麼變倒楣鬼了？','Did my frisbee turn into Jinx?'],
      ['這福袋怎麼會裝倒楣鬼？','Who put Jinx in my lucky bag?'],
      ['這張凶籤是誰塞給我的？','Who slipped me this bad fortune?'],
      ['我的溫泉蛋變成倒楣鬼了？','Jinx? Where’s my hot spring egg?']
    ],
    swap: [
      ['交換禮物！風呂敷還給我喔。','Swap time! I want my wrapping cloth back.'],
      ['你拿這個，我挑那個福袋。','You take this. I’ll take that lucky bag.'],
      ['大阪式交換，雙方都說賺！','An Osaka swap. We both claim a profit!'],
      ['像交換便當配菜一樣簡單。','Easy as swapping bento sides.']
    ],
    swapped: [
      ['我那件有櫻花記號耶！','Mine had a blossom on it!'],
      ['我只是在解包袱結耶。','I was just untying the knot!'],
      ['還沒算匯率就換完了？','We forgot the exchange rate!'],
      ['我以為只換一顆飯糰。','I thought we were trading rice balls.']
    ],
    steal: [
      ['拿到囉！踩著木屐來追我！','Got it! Catch me in those clogs!'],
      ['爪子一伸，藏進和服袖子。','One swipe and it’s up my sleeve.'],
      ['花瓣一飄，道具就易主啦。','One gust of petals and it’s mine.'],
      ['拿一件藏在便當盒底下。','Hiding this under my bento.']
    ],
    stolen: [
      ['奈良的鹿都沒你快！','You’re faster than a Nara deer!'],
      ['快把和服袖口翻出來！','Turn out those sleeves!'],
      ['東京怪盜，今晚你上頭條。','Tokyo’s phantom thief strikes again.'],
      ['我才低頭喝一口味噌湯。','I only took one sip of miso soup!']
    ],
    fizzle: [
      ['倒楣鬼咬住我的袖子了！','Jinx bit my sleeve!'],
      ['倒楣鬼，放開我的福袋。','Jinx, let go of my lucky bag.'],
      ['這支凶籤也太準了。','That bad fortune was spot on.'],
      ['道具卡在暖桌底下了？','Is my gear stuck under the kotatsu?']
    ],
    jinx: [
      ['我聞到凶籤的味道了。','Smells like bad luck.'],
      ['倒楣鬼，別碰我的髮簪！','Jinx, paws off my hairpin!'],
      ['早知道多買一個御守。','I should’ve bought another charm.'],
      ['抽到凶，糰子也掉了。','Bad luck. I dropped my dango.']
    ],
    jail: [
      ['我真的沒偷吃鹿仙貝！','I swear I didn’t eat the deer crackers!'],
      ['這間旅館沒有榻榻米？','No tatami in this inn?'],
      ['這裡能打電話到大阪嗎？','Can I call Osaka from here?'],
      ['牢飯有附醃蘿蔔嗎？','Do I get pickles with prison rice?']
    ],
    release: [
      ['出來了！夜櫻還開著嗎？','I’m out! Still time for night blossoms?'],
      ['終於能把木屐踢掉了。','Finally, I can kick off these clogs.'],
      ['下一班電車，還趕得上。','I can still catch the next train.'],
      ['走，去泡湯！','Off to the hot springs!']
    ],
    redlight: [
      ['紅燈耶，奈良的鹿也在等！','Even the Nara deer wait at red lights!'],
      ['紅燈亮得像串小燈籠。','Looks like a row of red lanterns.'],
      ['東京的號誌比我還忙。','Tokyo’s lights work harder than I do.'],
      ['這燈看起來像顆梅干。','That light looks like a pickled plum.']
    ]
  };

  // Older callers pass true for Egypt and false for Paris.
  const destination = chapter => chapter === 'japan' ? 'japan' :
    chapter === true || chapter === 'egypt' ? 'egypt' : 'paris';

  const scripts = {paris:quips, egypt:egyptQuips, japan:japanQuips};
  window.parisQuip = (id, event, lang, chapter = 'paris') =>
    scripts[destination(chapter)][event]?.[id]?.[lang] ?? '';

  const artists = [dog,cat,fox,panda];
  const art = {};
  window.mascot = (id, portrait = false, mood = '', chapter = 'paris', event = '') => {
    const place = destination(chapter);
    if (!art[place]) art[place] = artists.map(draw => draw('',place));
    let template = art[place][id];
    if (Object.hasOwn(expressions,mood)) {
      const pose = portrait ? '' : mood;
      template = '<g>' + motion(...expressions[mood]) + artists[id](mood,place,pose) +
        (portrait ? '' : gesture(id,place,mood,event)) + reaction(id,mood) + '</g>';
    }
    const viewBox = portrait ? '10 1 82 82' : mood ? '-3 -3 106 106' : '0 0 100 100';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" overflow="hidden" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${template}</svg>`;
  };
})();
