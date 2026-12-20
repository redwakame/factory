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

  function boots(fur, shadow) {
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

  function dog(mood) {
    return path('M37 75Q22 74 15 63L14 68L11 67Q8 87 36 86Z',gold)
      + paint('M12 70Q15 81 32 81L33 85Q11 85 12 70',nut)
      + boots(gold,nut)
      + path('M62 65Q71 65 75 77Q76 83 69 84L59 78Z',gold)
      // Sailor shirt and a cross-body satchel.
      + path('M37 56Q29 62 31 83Q48 91 70 83Q70 62 60 55Z',snow)
      + paint('M34 61H63L65 67Q50 71 34 68ZM32 72Q48 77 67 72L68 76Q49 81 32 76ZM32 80Q50 85 69 80V83Q50 90 32 83Z','#253c67')
      + path('M30 76L62 55L65 60L36 81Z','#aa5c2b',ink,1.2)
      + path('M26 77L41 75L44 88L28 91Z','#b7703b')
      + path('M25 77L41 74L42 81L27 84Z','#e89b49',ink,1.4)
      + path('M33 80H38V85H34Z','#ffdc72',ink,1.2)
      + path('M38 59Q32 55 29 64L27 72Q27 80 35 78L41 66Z',gold)
      + path('M30 60Q36 55 43 62L40 72L27 68Z',snow)
      + line('M29 65L40 68','#253c67',3)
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
      // Beret.
      + path('M39 10L37 6Q39 1 43 4L45 9Z','#ad2934')
      + path('M21 28Q19 15 39 10Q62 1 73 13L75 18L30 34Z','#cf2f39')
      + path('M17 30Q18 11 42 8Q66 2 72 15Q53 15 28 34Q17 38 17 30Z','#f74640')
      + paint('M18 29Q28 33 42 22L61 15Q43 20 27 34Q17 37 18 29','#ba2735')
      + paint('M23 24Q27 12 50 9L45 12L40 13L42 14L29 18Z','#ff9580');
  }

  function cat(mood) {
    return path('M32 79Q14 86 15 70Q10 63 7 72Q9 96 36 90Z',snow)
      + paint('M9 76Q15 88 31 84V89Q11 94 9 76',silver)
      + boots(snow,silver)
      + path('M35 58Q28 72 32 85Q53 91 69 84Q72 73 63 57Z','#6dbcf6')
      + paint('M33 66L47 67Q41 83 55 86L33 84Z',blue)
      + path('M34 64L28 77Q28 86 37 82L43 69M62 67L68 81Q74 85 76 78Q73 66 67 63',snow)
      + line('M45 72L44 85M47 76L48 77M59 76L60 77',blue,2)
      + path('M37 61L46 71L54 65L61 70L65 60Z',snow)
      + oval(54,69,4,4,'#ffc24d',ink)
      + line('M54 70V72',ink,1.4)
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
      + '<g transform="translate(39 16) rotate(-18)">' + bow('#c9f0ff','#559de5','#2656a4') + '</g>';
  }

  function fox(mood) {
    return path('M37 74Q22 51 5 64Q15 65 15 79Q20 98 40 85Z',orange)
      + paint('M8 63Q16 64 16 79L22 72L21 77L26 69L29 73V65Q21 58 8 63Z',cream)
      + paint('M16 79Q24 87 36 79V86Q21 94 16 79','#cb5731')
      + boots('#683b32',ink)
      + path('M35 57Q28 68 32 83L52 87L70 83Q70 68 61 58Z','#518859')
      + paint('M35 61L43 63L39 83L33 82Z','#355d44')
      + path('M39 63L49 81L60 64Z',cream)
      + path('M32 64Q25 68 27 80Q33 86 37 80L40 68L34 63ZM66 65L71 80Q77 81 78 75L74 63L68 62Z','#683b32')
      + paint('M29 73Q30 67 35 66Q31 70 31 76Z','#a96643')
      + line('M47 68L48 75M62 77H66','#fab550',2)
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
      + path('M42 11L40 7L45 4L48 9Z','#569860')
      + path('M26 29Q28 11 44 9Q62 5 73 24L38 31Z','#589758')
      + paint('M31 25Q33 14 46 11Q39 16 37 24Z','#a2cc6e')
      + line('M47 10Q56 12 58 22','#2a5b4a',1.4)
      + path('M31 28Q48 18 72 20Q91 23 76 28Q49 24 35 31Z','#87b958');
  }

  function panda(mood) {
    return boots(charcoal,ink)
      + path('M38 62Q19 65 21 78Q23 83 33 78L66 76Q80 82 81 71Q79 66 63 59Z',charcoal)
      + path('M34 62Q28 72 33 84Q48 90 68 83Q72 72 64 61Z',snow)
      + paint('M36 65Q34 84 60 85Q43 88 34 83Q30 74 36 65',silver)
      + line('M55 75L56 76M55 81L56 82','#634582',2)
      + '<g transform="translate(53 68) scale(.8)">' + bow('#dab8ff','#a074dc','#6d469b') + '</g>'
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
      + path('M70 71Q85 67 81 57Q80 48 86 48Q96 45 94 58Q91 73 77 78',charcoal)
      + oval(88,56,3.8,3.4,'#eb9fb5')
      + oval(85,52,1,1.2,'#eb9fb5') + oval(89,51,1,1.2,'#eb9fb5');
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
  function stickerFace(id, mood) {
    const eyes = [[48,72],[39,68],[42,68],[37,68]][id];
    const cx = [61,55,55,53][id];
    const accent = id === 3 ? snow : ink;
    let face = blush(eyes[0]-4,46) + blush(eyes[1]+3,46);
    let fx = '';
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
        fx = sparkle(18,20,1.1)+sparkle(87,32,.86)+sparkle(25,9,.64);
        break;
      case 'smug':
        mouth += line('M-8 12Q-2 19 8 11Q10 8 12 12',ink,2.6);
        fx = sparkle(81,54,1.1);
        break;
      case 'angry':
        mouth += line('M-7 16L-3 13L0 15L3 13L7 16',ink,2.6);
        fx = path('M21 8Q22 15 29 15M29 21Q22 21 21 28M15 28Q15 21 8 21M8 15Q15 15 15 8','none',snow,6)
          + line('M21 8Q22 15 29 15M29 21Q22 21 21 28M15 28Q15 21 8 21M8 15Q15 15 15 8','#e71d28',3.8);
        break;
      case 'shock':
        mouth += oval(0,16,4.8,6.3,'#702539',ink)+oval(0,19,3,2,'#ff98a3');
        fx = path('M12 6L24 5L21 24L16 24Z','#ffda4c',ink,2.2) + oval(19,30,3.5,3.5,'#ffda4c',ink);
        break;
      case 'cry':
        mouth += path('M-9 19Q-8 10 0 11Q8 10 9 19Q0 17 -9 19Z','#d34e64');
        fx = line('M15 32L15 18M21 28L21 13M27 25L27 16','#485da3',3);
        break;
      case 'laugh':
        mouth += path('M-11 9Q0 13 11 9Q8 23 0 23Q-9 23 -11 9Z','#902e42') +
          paint('M-7 18Q0 14 7 18Q0 26 -7 18','#ff8f9f');
        fx = tear(eyes[0]-9,42)+tear(eyes[1]+9,42) +
          line('M18 34L10 30M18 41L10 42M80 28L87 22M84 33L92 31','#c66314',3);
        break;
    }
    return face + `<g transform="translate(${cx} 38)">${mouth}</g>` + fx;
  }


  // Each exchange has one line per character in seating order.
  const quips = {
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
  const nileQuips = {
    flight: {1:['尼羅河畔的屋頂都歸我了。','I call dibs on the rooftops along the Nile.']},
    landmark: {1:['尼羅河第一座巨型貓跳台！','The Nile’s tallest cat tree!']},
    stolen: {2:['尼羅河怪盜，你上頭條了。','You made the headlines, Nile Prowler!']}
  };
  window.parisQuip = (id,event,lang,egypt=false) =>
    ((egypt && nileQuips[event]?.[id]) || quips[event]?.[id])?.[lang] ?? '';

  const artists = [dog,cat,fox,panda];
  const art = artists.map(draw => draw());
  window.mascot = (id, portrait = false, mood = '') => {
    const template = Object.hasOwn(expressions,mood)
      ? `<g>${motion(...expressions[mood])}${artists[id](mood)}</g>`
      : art[id];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${portrait ? '10 1 82 82' : '0 0 100 100'}" overflow="hidden" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${template}</svg>`;
  };
})();
