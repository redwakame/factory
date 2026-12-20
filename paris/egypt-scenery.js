// Nile Valley miniatures. As on the Paris board, a building occupies a
// 160 × 160 square with the near corner facing south. No SVG IDs to collide
// between the drawings in the lot inspector.
(() => {
  'use strict';
  const edge='#694034',ink='#213954',gold='#ffc841',light='#fff0ae';
  const path=(d,fill,stroke='none',width=1)=>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const pen=(d,color,width=1)=>path(d,'none',color,width);
  const oval=(x,y,rx,ry,fill,stroke='none',width=1)=>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const at=(transform,body)=>`<g transform="${transform}">${body}</g>`;
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const mirror=draw=>draw(false)+at('translate(160 0) scale(-1 1)',draw(true));
  const platform=(y,r,h,top,left,right)=>at(`translate(80 ${y})`,
    path(`M-${r} 0l${r} ${r/2}v${h}l-${r}-${r/2}Z`,left,edge,1.4)+
    path(`M${r} 0l-${r} ${r/2}v${h}l${r}-${r/2}Z`,right,edge,1.4)+
    path(`M-${r} 0L0 -${r/2} ${r} 0 0 ${r/2}Z`,top,edge,1.3)+
    pen(`M${1-r} 0L0 ${r/2-.5} ${r-1} 0`,'#fff6d4',1.7));
  const spark=(x,y,s)=>at(`translate(${x} ${y}) scale(${s})`,
    path('M0-13L3-4L11 0L3 3L0 13L-3 3L-11 0L-3-4Z','#fffede','#e78d15',1.3));

  // Thin fronds are drawn from the crown out with short, split leaflets.
  function palm(variant){
    const dark=variant%3===1?'#1d6966':'#255845';
    const sun=variant%3===1?'#69d698':'#a1d555';
    const frond=(rotation,stretch,colour,glint)=>at(`rotate(${rotation}) scale(${stretch} 1)`,
      path('M0 1Q41-38 72 6L52 1L54 6L40 2L40 7L27 3L24 7Z',colour,dark,1.9)+
      pen('M4 1Q34-12 61 1',glint,1.7));
    return oval(88,139,49,12,'#9956313d')+
      path('M61 143Q76 109 69 58L82 54Q93 107 80 143Z','#994933',edge,2.7)+
      path('M64 141Q76 90 71 59H77Q83 98 72 141Z','#e99c4a')+
      repeat(6,i=>pen(`M${73-i*i*.25} ${74+i*11}l6 4 7-3`,edge,2))+
      at(`translate(76 62) rotate(${(variant%3-1)*8})`,
        frond(-38,1,'#3e9e64',sun)+frond(211,.93,'#4aaf66',sun)+
        frond(6,1.09,'#257768','#64c584')+frond(165,1,'#32865c',sun)+
        frond(42,.89,'#378554',sun)+frond(130,.76,'#18705e','#70ba56')+
        frond(-12,.93,sun,'#def595')+frond(195,.95,sun,'#eaff99')+
        oval(1,5,8,8,'#bc6127',edge,2)+oval(-8,9,6,6,'#f4a527',edge,1.5)+
        oval(6,12,5,7,'#e88325',edge,1.5)+pen('M-9 7l3-2M5 10l2-1',light,2))+
      path('M63 147L41 133L59 136L53 120L69 134L78 124L76 138L96 131L80 147Z','#56934d',dark,1.6)+
      pen('M54 133l9 7M80 142l9-5','#bde665',3);
  }
  function pyramid(x,y,scale){
    return at(`translate(${x} ${y}) scale(${scale})`,
      path('M-75-23L-3-123L75-25L0 0Z','#ffe48f','#96553c',2.5)+
      path('M-3-123L75-25L0 0Z','#c16c37')+
      path('M-3-123L57-19L0 0Z','#da8642')+
      path('M-3-123L-2-3L-57-18Z','#ffcd65')+
      repeat(11,i=>{
        const x=7.25+6.2*i,y=-111+i*10.3;
        return pen(`M-${x+2} ${y-x*.31}L-1 ${y}L${x} ${y-x*.32}`,'#ae5b31',1)+
          pen(`M-${x+2} ${y-x*.31+1.5}L-1 ${y+1.5}`,'#fff0a9',1.5)+
          repeat(Math.floor(i/2),j=>pen(`M-${5+12*j+(i%2)*6} ${y-2-3.6*j-(i%2)*2}v-7`,'#df9b48',1.4)+
            pen(`M${6+12*j+(i%2)*5} ${y-1.9-3.6*j-(i%2)*1.6}v-7`,'#ad5d31',1.2));
      })+
      path('M-19-101L-3-123L14-101L-2-95Z',gold,'#9d572d',1.4)+
      path('M-19-101L-3-123L-2-95Z','#fff9c5')+
      pen('M-19-101L-2-95L14-101','#fff494',1.9)+
      pen('M-75-23L-3-123L75-25L0 0Z','#9c542b',2.2)+
      pen('M-73-23L-3-120L-1-4','#fff4bd',2.3));
  }
  function giza(){
    return oval(83,128,76,20,'#ac542c45')+
      pyramid(34,109,.44)+pyramid(97,122,.8)+pyramid(63,142,.72)+
      spark(91,21,.9)+spark(107,30,.47)+
      at('translate(108 76) scale(.44)',palm(0))+
      pen('M12 125l13 4M89 140l12-4M60 151h17','#fff1b9',3);
  }
  function obelisk(){
    return platform(130,49,5,'#fff3b6','#f4b749','#bc6036')+
      platform(119,37,8,'#ffeab1','#eb933e','#a65434')+
      platform(107,28,12,gold,'#33a2a0','#236883')+
      path('M55 110L65 28L80 5L95 28L105 110L80 122Z','#e4a154',edge,2)+
      path('M55 110L65 28L80 35V122Z','#ffde7c',edge,1.5)+
      path('M80 5L95 28L80 36L65 28Z','#ffd24e',edge,1.5)+
      path('M80 5V35L65 28Z','#fffcce')+
      pen('M63 105L71 39L76 42L74 109Z','#b27332',2)+
      pen('M89 42L97 105','#965733',4)+
      repeat(5,i=>oval(69-i*.8,49+12*i,2.2,3,ink))+
      pen('M56 97L80 109L103 97','#145788',5)+spark(67,14,.73);
  }
  function sailboat(){
    return oval(80,136,73,9,'#137e9688')+
      pen('M10 141h14M32 146h46M118 142h23M77 150h29','#bcfbf3',3)+
      path('M8 115Q80 125 149 112L129 136Q88 143 28 135Z','#9c4830',edge,3)+
      pen('M16 120Q76 131 144 117',gold,3)+
      pen('M28 131Q78 136 134 127','#223f64',4)+
      pen('M80 121L81 51M35 7L134 112',edge,5)+
      path('M37 10Q60 71 21 109L129 109Z','#fffbe0',edge,2.2)+
      path('M38 15Q62 73 23 108L80 108Q55 92 38 15Z','#f1d694')+
      pen('M41 22Q103 104 121 104M66 104H31','#fffcf0',3)+
      path('M35 8L7 14L35 22Z','#dc5335',edge,1.5);
  }
  function sphinx(){
    const paw=at('translate(0 117)',
      path('M-18-12H17V5L19 14L13 22H-17L-21 17Z','#efae54',edge,2)+
      path('M-18 4L8 8L11 18L-16 20Z','#ffdc86')+
      pen('M-12 18v-7M-4 18v-6M4 18v-6','#a7632d',2.4));
    return oval(80,129,74,16,'#955a2955')+
      path('M19 115L15 65L36 42H124L145 65L141 115L111 132H49Z','#ebaa4e',edge,3)+
      mirror(()=>at('translate(46 0)',paw))+
      path('M54 118L48 70H112L106 118Z','#ad652d',edge,2)+
      pen('M48 84Q80 129 112 84','#efc456',10)+pen('M48 76Q80 123 112 76',ink,6)+
      path('M22 44Q80-24 138 44L120 71L129 103L103 106L80 69L57 106L31 103L40 71Z',ink,edge,3)+
      mirror(()=>pen('M34 41L50 62L43 97M40 34L55 56L51 99M47 28L59 41M57 21L66 40M68 16L73 39',gold,4))+
      path('M48 39Q80 34 112 39L108 67L94 84L80 89L66 84L52 67Z','#e99d3b',edge,2)+
      path('M49 39H99L96 64L83 83H70L53 64Z','#ffdf83')+
      pen('M47 38L80 34L113 38',gold,6)+
      mirror(()=>pen('M53 50Q65 44 73 51M57 58L69 59',ink,3)+oval(65,57,2.7,3.4,ink))+
      pen('M80 56L76 67H83M72 73Q80 76 88 73','#ad5a27',2.8)+
      oval(80,26,7,12,'#14a899',gold,3)+spark(126,28,.9);
  }
  function temple(){
    const tower=path('M6 117L13 46L64 52L68 126Z','#edac58',edge,2.3)+
      path('M6 117L13 46L48 51L47 122Z','#ffe59a')+
      path('M5 34L71 42L65 55L12 49Z','#2a918d',edge,2)+
      pen('M10 40L67 47M8 113L65 121',gold,4)+
      pen('M15 53L61 58M11 108L64 115','#aa5c2f',2)+
      repeat(3,i=>at(`translate(${19+16*i} ${64+i*2})`,
        oval(0,2,4,6,'none','#be7538',2)+pen('M0 8V34M-5 13H5M-4 30H4','#be7538',2.5)));
    return oval(80,126,78,15,'#86442744')+
      path('M55 70H105V127H55Z',ink,edge,2)+
      path('M8 124L152 124L125 137H35Z','#fbd585',edge,1.8)+
      mirror(()=>tower)+path('M55 65H105L99 78H61Z',ink,edge,2)+
      pen('M57 68H104',gold,4)+oval(80,67,9,9,'#d74d22',gold,2.5)+
      path('M69 117H91L105 139H55Z','#fcd680',edge,1.2)+
      pen('M66 122H94M62 128H98M58 134H102','#bb7532',2)+
      mirror(()=>at('translate(-3 44) scale(.6)',obelisk()));
  }

  // Four district landmarks. Give all four the same gilt plinth, but a
  // distinct silhouette that also reads at the smallest board zoom.
  const plinth=()=>platform(115,76,6,'#f7c758','#ffdc67','#b66f26')+
    platform(111,73,4,'#ffe39d','#1b999e','#145d75');

  function cairoTower(){
    // A flared concrete lattice with light coming from the west.
    const node=(col,row)=>{
      const r=13+(row-3)*(row-3)*.67;
      return [80+col*r/3,51+row*12];
    };
    const outline=Array.from({length:7},(_,i)=>node(-3,i))
      .concat(Array.from({length:7},(_,i)=>node(3,6-i)));
    const lattice=repeat(6,j=>repeat(6,i=>{
      const step=(i+j)%2;
      return `M${node(i-3+step,j)}L${node(i-2-step,j+1)}`;
    }));
    return plinth()+
      at('translate(5 71) scale(.49)',palm(0))+
      at('translate(103 64) scale(.49)',palm(1))+
      platform(117,39,4,'#fff7d1','#e9a456','#9e5330')+
      oval(80,120,26,10,'#c69353',edge,2)+
      path('M'+outline.join('L')+'Z','#416278',ink,3)+
      pen(lattice,'#bb966a',3.6)+pen(lattice,'#fff9de',2.15)+
      pen('M62 53Q72 85 61 122','#fffef0',3.4)+
      pen('M98 53Q88 85 99 122','#dec093',3.4)+
      path('M60 119Q79 127 100 119L102 125Q84 135 58 125Z','#dac292',edge,1.8)+
      pen('M64 122Q80 128 96 122','#fff8cc',1.8)+
      path('M78 12L76 35H84L82 12Z','#ca4436',edge,1.4)+
      oval(80,12,3.1,3.2,'#ee5844',edge)+
      path('M51 34V46L61 58Q80 65 99 58L109 46V34Z','#fff5ce',ink,2.7)+
      path('M52 38Q80 49 108 38V47Q80 59 52 47Z','#11607c',ink,2)+
      repeat(7,i=>pen(`M${56+i*8} ${45-(i-3)*(i-3)*.57}v7`,i<3?'#e3fdff':'#71c5d8',2))+
      oval(80,34,30,8.5,'#fff7dc',ink,2.5)+oval(80,31,21,5.7,'#c3844a',edge,1.5)+
      oval(80,29,18,4.3,'#ffe381',edge,1.2)+pen('M60 54Q80 61 100 54','#c77b36',2.2)+
      spark(48,46,.64)+spark(113,25,.48);
  }
  function greatPyramid(){
    return plinth()+pyramid(79,128,.92)+
      // The stepped entrance and the guardian sit on the near side.
      path('M47 93L62 98V115L47 109Z','#855126',edge,1.7)+
      path('M51 99L58 101V112L51 109Z',ink)+
      repeat(4,i=>path(`M${45-i*3} ${108+i*3}l19 6v4l-19-6Z`,i%2?gold:light,edge,.8))+
      at('translate(82 75) scale(.49)',sphinx())+
      spark(88,18,.8)+spark(100,35,.47);
  }
  function luxorTemple(){
    const colonnade=repeat(6,i=>at(`translate(${28+i*20.8} 39)`,
      path('M-5 0H5L7 35H-7Z','#f8c878',edge,2)+
      path('M-9-7Q-5 5 0 4Q5 5 9-7Z','#209890',edge,2)+
      pen('M-6 5H6M-6 11H6','#ac5633',2)+pen('M-2 14V30',light,2)));
    return plinth()+
      path('M15 22L145 22L138 34H22Z','#dea254',edge,2)+
      pen('M21 26H139',light,3)+colonnade+
      at('translate(4 17) scale(.95 .88)',temple())+
      mirror(()=>path('M80 79L45 70L52 83L80 86Z','#177b8d',edge,1.6)+
        pen('M55 75L59 83M63 77L66 84M71 79L73 84',gold,2))+
      oval(80,80,7,7,'#da4836',gold,2.3)+spark(112,17,.66);
  }
  function highDam(){
    const granite=mirror(()=>path('M3 110L7 78L16 48L33 39L48 70L39 118L24 120Z','#bb654d',edge,2)+
      path('M7 78L19 58L16 48L33 39L30 64Z','#f8ab73')+
      path('M7 83L30 64L23 103L11 112Z','#db8050')+
      path('M28 89L36 72L42 102L38 119L18 113Z','#8a493d')+
      pen('M7 90L18 80L17 96M19 53L23 50L21 55M29 74L26 85','#ffc08c',2.3));
    const outlets=repeat(3,i=>at(`translate(${54+26*i} 93)`,
      path('M-9 18V-7Q0-18 9-7V18Z',ink,'#496278',1.7)+
      path('M-7 2Q0-1 7 2L13 33H-13Z','#1baad2',ink,1.5)+
      path('M-6 2Q-2 0 0 2L-1 31H-11Z','#8beafd')+
      pen('M-4 5L-7 24M4 7L6 27','#fffde9',1.9)+
      oval(0,33,14,5,'#a4eafb')+oval(-6,29,6,4,'#f0ffff')+
      oval(3,31,9,5,'#ecffff')+oval(7,26,4,3,'#c7fdff')));
    const boulevard=path('M14 50Q80 64 146 50L136 63Q80 77 24 63Z','#455774',ink,2)+
      pen('M14 49Q80 63 146 49M21 64Q80 78 139 64','#fff0bc',2.1)+
      repeat(9,i=>pen(`M${21+13.6*i} ${64-(i-4)*(i-4)*.385}h6`,light,2))+
      at('translate(91 54) rotate(-5)',
        path('M-12 8L-11 1L-6 0L-3-5H6L11 0L14 2V8Z','#da3f32',ink,1.7)+
        pen('M-2-2H6','#ecf4df',3)+oval(-7,8,2.6,2.6,ink)+oval(9,8,2.6,2.6,ink));
    return plinth()+
      path('M15 53L80 16L145 53L122 69H38Z','#238fd4',ink,2)+
      path('M23 51L80 19L103 33L49 53Z','#51ced5')+
      pen('M59 37h14m6 10h14M44 45h7M85 33h6M68 51h4','#eafff7',2.2)+
      path('M12 107L28 93H132L148 107L80 145Z','#25b7c9',ink,1.9)+
      granite+
      path('M18 55Q80 69 142 55L126 116Q80 124 34 116Z','#b7c2c6',ink,2.6)+
      path('M19 60L31 64L46 116L33 116ZM140 60L126 63L113 119L127 117Z','#6a7a8b')+
      pen('M24 65Q80 81 136 65','#687882',4.5)+pen('M33 73Q80 85 127 73','#fff0c9',2.5)+
      outlets+boulevard+pen('M63 133H81M87 132H95M79 138H85','#d7ffec',2.5)+
      mirror(()=>at('translate(11 10) scale(.27)',palm(1)))+spark(69,29,.64);
  }
  const districtArt=[cairoTower,greatPyramid,luxorTemple,highDam];

  // A blue-washed mudbrick home, a villa around an open pool and a
  // three-storey river hotel. Reuse each tier's silhouette during a spell.
  const colorways=[
    ['#078d92','#155572'],['#ce5f33','#812e27'],['#528844','#155740'],
    ['#3f7ac0','#233e72'],['#ab517c','#612e5a'],['#1a9682','#165570']
  ];
  function blessing(variant){
    if(variant==='luck')return spark(23,53,.61)+
      path('M128 4L135 17L151 20L139 31L142 46L128 39L114 46L117 31L105 20L121 17Z',gold,'#a45812',2.8)+
      path('M128 11L132 22L144 22L133 26L128 36L125 25L114 22L125 22Z','#fffde2');
    if(variant==='jinx')return path('M108 36Q95 29 102 19Q105 13 112 14Q125-5 140 13Q162 13 152 35Z','#655b98','#382552',3)+
      path('M122 24L137 22L130 34L140 34L117 58L122 40L113 41Z','#fff18a','#382552',2.4);
    return '';
  }
  function dome(x,y,r,paint,trim){
    return at(`translate(${x} ${y}) scale(${r/20})`,
      oval(0,1,21,7,trim,edge,1.3)+
      path('M-20 0Q-20-17 0-23Q20-17 20 0Q0 9-20 0Z',paint,edge,1.4)+
      path('M0-23Q15-9 8 3L19 0Q18-18 0-23',trim)+
      pen('M-14-4Q-14-13-3-19','#fff1b5',2.4)+
      pen('M0-22V-28',edge,3)+oval(0,-28,3,3,gold,edge));
  }
  function building(type,v){
    const n=type==='cottage'?1:type==='hotel'?3:2;
    const [paint,trim]=v==='luck'?['#f6ae22','#a8481d']:v==='jinx'?['#76649c','#372c62']:colorways[v%6];
    const wall=v==='jinx'?['#cdc8da','#8f80b4']:v==='luck'?['#fff8a0','#ebb73d']:
      n===1?['#f4b569','#c77140']:['#fff4cd','#e3af73'];
    const r=n===1?44:53,h=[0,41,30,24][n],roof=142-h*n-r/2;
    const facade=mirror(right=>at(`matrix(${r/54} ${r/108} 0 1 ${80-r} ${roof})`,
      path(`M0 0H54V${h*n}H0Z`,wall[+right],edge,1.8)+
      repeat(n,i=>{
        const bottom=i===n-1;
        return at(`translate(0 ${h*i})`,
          pen('M1 3H53',right?'#9d6a48':'#b78051',5)+
          pen(`M1 ${h-1}H53`,right?trim:paint,2.5)+
          repeat(3,j=>{
            const door=bottom&&!right&&j===1;
            const size=door?h-9:h-14;
            return at(`translate(${10+j*17} 10)`,
              path(`M-6 ${size}V4Q-6-2 0-3Q6-2 6 4V${size}Z`,door?trim:ink,trim,2)+
              (door?pen(`M-4 ${size}V4Q0-5 4 4V${size}`,paint,2)+oval(-1,size*.6,1.6,1.6,gold):
                pen(`M-3 3v${size-4}M3 3v${size-4}`,right?'#ffaa40':'#ffe581',2.4)+
                pen(`M-7 ${size}h14`,trim,2.4)+pen(`M-7 ${size-1}h14`,light,1.7)));
          })+
          (n===3&&bottom?repeat(9,j=>path(`M${j*6} 4h6l-4 9q-3 3-6 0Z`,j%2?'#fff4ce':paint,edge,.8)):''));
      })));
    const roofLine=platform(roof-3,r+3,5,'#eeb773',paint,trim)+
      pen(`M${83-r} ${roof-3}l${r-3} ${(r-3)/2} ${r-3} -${(r-3)/2}`,light,2.5);
    let top;
    if(n===1){
      top=dome(80,roof-6,29,paint,trim)+
        at('translate(4 81) scale(.45)',palm(1));
    }else if(n===2){
      top=platform(roof-1,32,2,'#52d6c7',trim,trim)+pen('M71 57h7m3 4h9','#ceffff',1.7)+
        dome(50,roof-8,15,paint,trim)+dome(110,roof-8,15,paint,trim);
    }else{
      top=dome(43,roof,13,paint,trim)+dome(117,roof,13,paint,trim)+
        dome(80,roof-5,23,paint,trim)+
        mirror(()=>at('translate(0 75) scale(.45)',palm(2)));
    }
    return platform(117,77,4,'#f8de9e','#db9857','#ad6136')+facade+roofLine+top+blessing(v);
  }
  const cache=new Map();
  const landmarks={tree:palm,pyramids:giza,obelisk,sailboat,sphinx,temple,landmark:i=>districtArt[i]()};
  window.egyptScenery=(type,v=0)=>{
    const key=type+':'+v;
    if(!cache.has(key)){
      const body=landmarks[type]?landmarks[type](v):building(type,v);
      cache.set(key,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`);
    }
    return cache.get(key);
  };
})();
