// Sakura chapter. The same 160-unit, ID-free miniatures are used by the
// map renderer, the destination picker and the building inspector.
(() => {
  'use strict';
  const ink='#433047',bark='#62323b',cedar='#a0452f',beam='#7c312b',red='#ec4532',
    gold='#ffc640',cream='#fff4ce',tile='#35405a',teal='#238e89',jade='#164f5f';
  const path=(d,f,s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const line=(d,s,w=1)=>path(d,'none',s,w);
  const oval=(x,y,rx,ry,f,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const box=(x,y,w,h,f,s,t)=>path(`M${x} ${y}h${w}v${h}h-${w}Z`,f,s,t);
  const at=(t,b)=>`<g transform="${t}">${b}</g>`;
  const put=(x,y,s,b)=>at(`translate(${x} ${y}) scale(${s})`,b);
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const mirror=f=>f(false)+at('translate(160) scale(-1 1)',f(true));
  const shadow=(x,y,r)=>oval(x,y,r,r*.25,'#3b454938');
  const star=(x,y,s)=>put(x,y,s,path('M0-11Q2-1 9 0Q1 1 0 11Q-2 1-9 0Q-1-1 0-11Z','#fffdd6','#dd8c28',1.2));
  const bloom=(x,y,s)=>put(x,y,s,
    repeat(5,i=>at(`rotate(${i*72})`,path('M0 0Q-7-6-2-10L0-8L2-10Q7-5 0 0','#fffbeb')))+oval(0,0,2,2,'#f77777'));
  function tree(v){
    // Uneven clusters give each flowering crown its own silhouette.
    const pink=v!==2;
    const [edge,dark,mid,hi,tip]=[
      ['#9e4160','#de5985','#ff91ab','#ffc3cd','#fff3e7'],
      ['#ad5473','#ed7999','#ffb7cb','#ffdae0','#fff7ee'],
      ['#22514c','#307d60','#60ad61','#98d66a','#dcf790']
    ][v%3];
    const crown=(x,y,s)=>put(x,y,s,
      path('M-37 4Q-41-6-31-9Q-29-23-15-20Q-6-35 9-25Q23-26 25-14Q37-14 35-4Q45 5 34 12Q28 19 20 16Q7 27-3 19Q-16 25-22 17Q-33 19-37 4Z',dark,edge,2.5)+
      path('M-35 0Q-34-11-24-8Q-24-19-12-17Q-5-32 8-22Q21-23 21-13Q31-12 31-4Q40 1 32 6Q18 4 16 11Q5 6-4 13Q-13 8-19 12Q-24 5-31 8Z',mid)+
      path('M-33-4Q-31-9-24-8Q-23-18-11-17Q-6-29 7-21Q15-23 17-14Q11-16 5-9Q-5-13-9-6Q-19-10-22-3Z',hi)+
      line('M-21-12q3-5 9-3M-6-18q4-6 10-2',tip,3)+
      repeat(11,i=>oval(-25+(i*19)%53,-11+(i*7)%22,i%3?2:3,1.8,i%3?hi:edge))+
      (pink?bloom(-11,-5,.65)+bloom(19,-9,.52):''));
    return shadow(83,139,60)+crown(53,74,1.1)+crown(108,67,1.09)+
      path('M59 141L70 130L73 100L47 87L25 84L48 78L39 61L57 79L72 83L65 59L77 40L80 62L87 84L113 66L119 49L121 71L90 97L88 121L99 139L85 137L76 146Z','#854037',ink,3)+
      line('M73 134L79 112L78 91L63 86M81 84L74 66M88 89L105 79','#e69b55',3)+
      crown(46,v===1?43:48,.94)+crown(112,46,1.08)+crown(79,35,1.13)+
      crown(78,70,.83)+crown(123,80,.82)+crown(29,76,.68)+
      path('M37 142Q43 128 53 134Q60 120 69 135L89 142Q91 130 102 134Q112 120 124 138Q107 149 37 142Z','#68aa52','#3b7947',2)+
      line('M45 139l12-3M96 139l9-4','#c7e78c',4)+
      (pink?bloom(52,143,.62)+bloom(108,137,.68)+bloom(39,101,.52):'');
  }
  function lantern(x,y,s=1){
    return put(x,y,s,box(-6,-15,12,29,ink)+oval(0,0,10,13,'#ec382d',bark,2)+
      oval(-2,-1,7,11,'#ff7733')+line('M-8-6H8M-9 0H9M-8 6H8',red,1.7)+
      line('M-4-7V4','#ffdf7d',2.6)+line('M0 14v7',gold,3));
  }
  function lanterns(){
    return shadow(80,144,37)+box(75,33,10,110,cedar,bark,3)+
      box(34,41,92,7,red,bark,3)+oval(80,32,6,7,gold,bark,2)+
      mirror(()=>line('M46 48v18',bark,3)+lantern(46,85,1.65))+
      box(67,133,26,14,tile,ink,2)+box(68,133,24,4,'#b7a597');
  }
  function torii(){
    return shadow(80,142,76)+
      mirror(()=>path('M25 141L32 36H47L44 141Z',red,beam,2.8)+
        line('M35 39L30 122','#ff9b4e',3.4)+box(23,119,22,24,tile,ink,2.5)+
        box(23,122,22,4,gold)+box(29,35,22,11,bark,ink,2))+
      box(13,59,134,10,red,beam,2.6)+line('M16 61H144','#ffae62',2.7)+
      path('M11 20Q80 38 149 20L138 40Q80 51 22 40Z',red,bark,3)+
      path('M3 11Q80 32 157 11L149 26Q80 43 11 26Z',ink,ink,2)+
      line('M7 14Q80 34 153 14','#777d99',3)+
      box(70,38,20,29,ink,gold,2)+bloom(80,51,.73)+
      line('M46 73Q80 93 114 73','#865333',5)+line('M46 72Q80 92 114 72','#f7c674',2.4)+
      repeat(4,i=>put(52+i*18,76+(i===1||i===2?5:0),.86,path('M-3 0H4L1 7L6 8L0 17L-4 22L-1 12L-6 10Z',cream,'#966651',1.2)))+
      lantern(19,85,.96)+lantern(141,85,.96);
  }

  // Tiled eaves with swept corners. Gold ridge caps remain legible at
  // board scale. Centre each roof over x=80, bottom lip near y.
  function roof(y,w,h,face,edge,trim=gold){
    return at(`translate(80 ${y}) scale(${w/140} ${h/32})`,
      path('M-69-9Q-45-12-31-32H31Q45-12 69-9L60 0Q0 10-60 0Z',face,ink,2.6)+
      path('M-69-9Q-39-9 0-5Q45-4 69-9L60 0Q0 10-60 0Z',edge)+
      repeat(15,i=>line(`M${(i-7)*4} -30L${(i-7)*8.4} ${-5-Math.abs(i-7)*.46}`,i<7?'#fffde273':'#13112c62',1.6))+
      line('M-69-9Q0 3 69-9',trim,2.4)+line('M-34-33Q0-28 34-33',ink,5)+
      line('M-34-34Q0-29 34-34',face,2.5));
  }
  function pagoda(){
    return box(77,4,6,61,ink)+repeat(5,i=>oval(80,12+i*5,i+3,2,gold,beam))+
      repeat(5,i=>{
        const y=144-i*21,w=65-i*6;
        return box(80-w/2,y-20,w,21,cream,bark,2)+
          repeat(5,k=>box(80-w/2+k*(w-5)/4,y-20,5,21,red,beam))+
          roof(y-18,w*1.6,22,teal,jade);
      });
  }
  function fuji(){
    // A freestanding mountain silhouette also used for the chapter button.
    return oval(106,45,37,37,'#fa7264','#ffdb95',2.5)+
      path('M4 52h19q-4-10 13-8q7-15 20-2h25q6 6-1 9H57q-2 7-10 6H4Z',cream,'#e4aa71',1.4)+
      path('M3 107Q44 84 65 34L77 37L88 33L97 35Q112 73 157 106L138 128H16Z','#548ac0',ink,2.2)+
      path('M88 36L101 56L114 78L95 61L127 108L86 82L98 104L70 96Z','#346796')+
      path('M6 107Q44 84 65 34L77 37L67 63L54 76L39 100Z','#95cee0')+
      path('M40 76Q53 62 65 34L77 37L88 33L97 35Q103 51 117 71L100 62L105 77L88 55L87 73L78 58L61 82L68 56L54 71L59 60Z','#fffdf1','#4e78a1',1.4)+
      path('M84 38L95 36L102 54L89 47L86 60L80 45L69 53L75 40Z','#cbe4f0')+
      path('M6 111L32 93L56 101L94 88L126 97L154 87V125H6Z','#377e7a',jade,1.6)+
      path('M2 118Q25 96 61 111Q104 127 158 100L147 130Q96 151 13 133Z','#7fbb7a','#427767',2)+
      path('M19 125Q71 109 138 128Q98 162 19 125Z','#68c9c7',jade,1.4)+
      line('M51 128h34m11 3h18m-41 4h23',cream,2.3)+
      put(-3,48,.62,pagoda())+put(93,78,.42,tree(0))+put(7,104,.3,tree(1))+
      path('M92 83h17q1-7 10-6q5-12 18-2h15q7 5-1 8h-16q-1 6-9 6H92q-6-2 0-6Z','#fff5dd','#bf8d7b',1.35);
  }
  function bridge(){
    return shadow(78,119,71)+
      path('M4 112Q78 26 153 93L146 109Q82 50 11 127Z','#a43827',ink,3)+
      path('M4 112Q78 26 153 93L141 71Q74 8 4 92Z','#f7bb7f',bark,2)+
      repeat(11,i=>line(`M${10+i*13.6} ${105-14.5*i+1.25*i*i}l-6-16`,'#a25133',1.6))+
      line('M5 109Q79 26 151 91','#ff814f',5)+
      repeat(2,row=>at(`translate(${row*7} ${row*17}) scale(.95 1)`,
        repeat(7,i=>{
          const x=6+i*24,y=96-25*i+3.6*i*i;
          return box(x-2,y-29,5,31,red,bark,1.6)+oval(x,y-30,4,4,gold,bark,1.4);
        })+line('M5 70Q79-3 151 51',bark,7)+line('M5 69Q79-4 151 50',red,4)+line('M6 82Q79 9 151 63',red,3)));
  }
  function base(monument=false){
    return path('M5 115L80 84L155 115V122L80 157L5 122Z',monument?gold:'#b98d75',bark,2.2)+
      path('M5 115L80 80L155 115L80 150Z',monument?'#469e94':'#efd1a6',bark,2.2)+
      line('M7 115L80 149L153 115',cream,2);
  }
  function stairs(){
    return repeat(4,i=>box(66-i*2,122+i*4,28+i*4,5,i%2?'#dcc1a2':'#fff3ce','#73565b',1.3));
  }
  const roofs=[['#556180','#31334d'],['#3d8783','#1c475b'],['#5e759a','#2a3459'],
    ['#ad5044','#642b39'],['#877196','#584268'],['#4195a3','#20536b']];
  function aura(v){
    if(v==='luck')return star(129,19,1.5)+star(143,37,.86)+star(25,48,.95);
    if(v==='jinx')return path('M103 32Q97 21 110 18Q119-2 137 14Q158 11 150 33Z','#79629e',ink,3)+
      path('M121 24H138L130 35H141L116 58L122 40H113Z','#fff1a2',ink,1.8);
    return '';
  }
  function building(type,v){
    const n=type==='hotel'?3:type==='house'?2:1;
    const [cap,edge]=v==='luck'?['#f7b639','#a75b21']:v==='jinx'?['#725592','#443159']:roofs[v%6];
    const h=n===1?38:n===2?30:24,w=n===1?92:n===2?108:113;
    const eave=125-h*n;
    const noren=n===1?'#354e7c':n===2?'#308069':'#b73b54';
    const floor=(y,j)=>{
      const front=box(80-w/2,y,w,h,'#f2b575',bark,2.6)+box(80-w/2+2,y+2,w-4,h*.28,'#9f493a')+
        repeat(5,k=>{
          const door=!j&&k===2;
          const d=w/5,x=80-w/2+k*d;
          return box(x+2,y+4,d-4,h-5,door?bark:k%2?'#ffd77e':'#ffe9b4',beam,2.6)+
            line(`M${x+d/2} ${y+5}v${h-8}M${x+3} ${y+h*.62}h${d-6}`,cedar,1.6)+
            (!j&&k!==2?repeat(4,i=>box(x+2+i*d/5,y+h*.6,d/9,h*.4,beam)):'');
        });
      if(!j)return front+box(58,y+4,44,4,ink)+
        repeat(3,i=>path(`M${59+i*14} ${y+7}h14v11q-7 4-14 0Z`,noren,ink,1.4))+
        bloom(80,y+13,.55)+lantern(81-w/2,y+15,.84)+lantern(79+w/2,y+15,.84);
      return front+box(75-w/2,y+h-7,w+10,7,cedar,bark,2)+
        repeat(11,k=>box(80-w/2+k*w/10-1.4,y+h-12,3,11,beam))+
        line(`M${76-w/2} ${y+h-11}h${w+8}`,red,2.8)+
        roof(y+h+2,w+18,8,cap,edge,'#cdb999');
    };
    let extras='';
    if(n===1)extras=put(0,97,.29,tree(2));
    if(n===2)extras=put(0,87,.36,tree(0))+
      box(113,66,20,39,'#486b4e',bark,2.2)+bloom(123,78,.73)+line('M118 89H128M120 94H126',cream,2);
    if(n===3)extras=put(90,101,.92,
      oval(34,21,33,15,'#b5663b',bark,2.4)+oval(34,17,33,13,'#fff2c0',bark,2)+
      oval(34,17,28,10,'#53c6d3',jade,1.7)+line('M16 17H31M42 20H52',cream,2)+
      repeat(3,i=>line(`M${19+i*14} 8q10-8 0-15t2-16`,'#fff9e9',4.5)))+
      path('M57 42L80 19L103 42Z',cream,ink,2.3)+line('M59 40L80 21L101 40',edge,5)+
      bloom(80,34,.77);
    return base()+stairs()+repeat(n,j=>floor(125-(j+1)*h,j))+
      roof(eave+2,w+34,n===3?23:32,cap,edge,'#ecdab3')+extras+aura(v);
  }

  // Kyoto. Gilded balconies and a small phoenix on the roof ridge.
  function kinkaku(){
    return base(true)+put(1,72,.42,tree(2))+put(97,62,.45,tree(2))+
      repeat(3,j=>{
        const w=101-20*j,y=125-30*j;
        return box(80-w/2,y-29,w,29,j===0?cream:gold,bark,2)+
          repeat(5,i=>box(84-w/2+i*w/5,y-22,w/5-8,18,j===0?bark:'#a85d2e',beam,1.6))+
          box(75-w/2,y-8,w+10,8,'#ed952a',bark,2)+
          repeat(12,i=>box(80-w/2+i*w/11,y-13,2.6,12,'#ffdd64'))+
          line(`M${76-w/2} ${y-12}h${w+8}`,cream,2.8)+
          roof(y-27,w+30,18,'#725056',bark);
      })+stairs()+line('M80 20V12',bark,3)+
      path('M79 16Q66 14 67 5L77 8L80 3L84 8L95 4Q94 15 79 16Z',gold,cedar,1.5)+
      star(33,56,.9)+star(136,75,.7);
  }
  // Nara. The Great Buddha Hall has a broad cypress facade and two
  // golden shibi ornaments rising from its green-tiled double roof.
  function todaiji(){
    return base(true)+box(22,72,116,52,cream,bark,2.7)+
      repeat(7,i=>box(23+i*17,86,12,37,i===3?ink:cedar,bark,1.6)+
        box(21+i*17,74,5,50,beam)+line(`M${27+i*17} 90v28`,i===3?ink:'#e78b54',2))+
      box(17,117,126,7,beam,bark,2)+stairs()+
      roof(78,154,33,'#407f7a',jade,'#ffd4a4')+
      box(35,40,90,19,cream,bark,2)+repeat(9,i=>box(37+i*10,41,4,18,beam))+
      roof(46,136,28,'#459486',jade,'#edc88a')+
      mirror(()=>path('M56 17Q46 23 39 8L42 24Q51 28 56 17Z',gold,cedar,1.8))+
      path('M46 78Q64 81 80 61Q96 81 114 78L111 85Q80 92 49 85Z',beam,ink,2.4)+
      line('M42 77Q63 82 80 60Q97 82 118 77',jade,5)+line('M43 75Q65 80 80 59Q95 80 117 75',teal,2.2)+
      box(74,74,12,16,ink,gold,1.9)+lantern(48,102,.8)+lantern(112,102,.8);
  }
  function osaka(){
    const gable=(x,y,s)=>put(x,y,s,
      path('M-23 0Q-10-2 0-18Q10-2 23 0Z',cream,ink,1.4)+
      line('M-24 0Q-10-3 0-20Q10-3 24 0',jade,4)+line('M-22-1Q-8-4 0-18Q8-4 22-1',gold,1.7)+
      box(-3,-10,6,8,ink));
    return base(true)+path('M19 125L31 90H129L141 125L80 138Z','#898498',ink,2.2)+
      line('M26 106H134M22 117L80 122L138 117M49 95V105M38 106V118M63 107V120M95 107V120M116 106V118','#d8c7be',3)+
      repeat(4,i=>{
        const y=105-i*21,w=108-i*19;
        return box(80-w/2,y-24,w,24,i===3?ink:'#fff9dc',ink,1.8)+
          repeat(5,k=>box(83-w/2+k*w/5,y-15,w/5-6,10,i===3?gold:ink))+
          roof(y-19,w+30,17,teal,jade);
      })+gable(49,88,1)+gable(111,88,1)+gable(80,67,1.29)+
      mirror(()=>path('M63 6L53 2L54 10L63 12Z',gold,cedar,1.2))+
      put(2,98,.28,tree(0))+put(112,97,.27,tree(1));
  }
  function tokyo(){
    const side=i=>[19,36,47,55,61,65,68,71][i],height=i=>134-i*14;
    return base(true)+put(0,62,.5,tree(0))+put(91,73,.44,tree(1))+
      mirror(()=>repeat(7,i=>{
        const x=side(i),y=height(i),u=side(i+1),white=i===3||i===5;
        return line(`M${x} ${y}L${u} ${y-14}L${x+13} ${y}L${u+11} ${y-14}H${u}`,ink,5.4)+
          line(`M${x} ${y}L${u} ${y-14}L${x+13} ${y}L${u+11} ${y-14}H${u}`,white?cream:red,3.4);
      })+box(14,129,25,8,tile,ink,1.6))+
      line('M34 127Q80 69 126 127',bark,7)+line('M34 127Q80 69 126 127',red,4)+
      repeat(4,i=>box(77,6+i*9,6,10,i%2?cream:red,bark,1))+
      oval(80,6,4,4,red,ink,1.5)+
      repeat(2,i=>put(80,i===0?89:43,i===0?1:.55,
        box(-31,-8,62,16,red,ink,2.8)+box(-28,-4,56,8,tile,cream,2)+
        repeat(7,k=>box(-25+k*8,-3,3,6,'#adf2f4'))))+star(100,30,.75);
  }
  const art={tree,fuji,torii,lantern:lanterns,bridge,pagoda,landmark:i=>[kinkaku,todaiji,osaka,tokyo][i]()};
  const cache=new Map();
  window.japanScenery=(type,v=0)=>{
    const key=type+':'+v;
    if(!cache.has(key)){
      const body=art[type]?art[type](v):building(type,v);
      cache.set(key,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`);
    }
    return cache.get(key);
  };
})();
