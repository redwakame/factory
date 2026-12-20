// Individual toy pieces. All shading is local to the SVG so a piece can
// move from the parts tray to an image on the physics canvas unchanged.
(() => {
  'use strict';
  const edge='#60301c', dark='#431f14', cream='#fff3d2';
  const path=(d,fill,stroke='none',w=1)=>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,stroke,w=1)=>path(d,'none',stroke,w);
  const oval=(x,y,rx,ry,fill,stroke='none',w=1)=>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const circle=(x,y,r,...args)=>oval(x,y,r,r,...args);
  const box=(x,y,w,h,r,fill,stroke='none',width=1)=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const group=(transform,art)=>`<g transform="${transform}">${art}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const glint=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/10})`,
    path('M0-10Q1 0 8 0Q1 1 0 10Q-1 1-8 0Q-1 0 0-10Z','#fffbd7'));

  // @material is replaced with a unique paint server when exported.
  const metal=['#58433c','#c39d74','#fcf3d6','#bdc1c6','#827978','#60534f','#d6c6a2'];
  const brass=['#9d4e0c','#f0a125','#fff9bb','#ffcb38','#d98a12','#984204','#f4ac22'];
  const finishes={
    steel:metal,band:metal,gold:brass,trim:brass,
    bolt:['#fffde2','#fff0a0','#f6bf2c','#cd7408','#984107'],
    pin:['#fffde3','#e6e6d8','#a39588','#534541'],
    leather:['#763110','#b5551b','#df8a36','#c06627','#833912'],
    hide:['#ffbe6e','#d27c34','#b45721','#943e16'],
    red:['#ff7750','#e73e20','#bd2215','#871a12'],
    white:['#fffdea','#ffeac4','#f4d39f','#d09a63'],
    teal:['#63d7bc','#129786','#036a66','#034044'],
    tealRod:['#072e31','#239181','#9bf9cf','#28a591','#00696a','#083339'],
    copper:['#8e2e09','#f3701c','#ffde89','#ff802b','#e44108','#992405'],
    wood:['#f6b45a','#c37b34','#b86122','#92421c'],
    crust:['#ffe094','#ef9727','#c36317','#873812'],
    cheese:['#fff3a8','#ffe16a','#feae37']
  };
  function paint(name,id){
    const colors=finishes[name];
    const radial=name==='bolt'||name==='pin';
    const vertical=['band','trim','red','white','teal','hide','wood','crust','cheese','copper'].includes(name);
    const tag=radial?'radialGradient':'linearGradient';
    const axis=radial?'cx=".34" cy=".23" r=".77"':vertical?'x2="0" y2="1"':'x2="1" y2="0"';
    return `<${tag} id="${id}" ${axis}>`+
      colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+
      `</${tag}>`;
  }
  function stud(x,y,r,silver=false){
    return oval(x,y+r*.26,r*1.09,r,'#4d220c80')+
      circle(x,y,r,silver?'@pin':'@bolt',edge,r*.14)+
      circle(x-r*.29,y-r*.38,r*.2,'#fffef5')+
      oval(x+r*.17,y-r*.49,r*.11,r*.08,cream);
  }
  // Short streaks in the direction of the grain, stable on every redraw.
  function grain(x,y,width,height,count){
    return repeat(count,i=>{
      const a=x+width*((i*.618)%1),b=y+height*((i*.337)%1);
      const w=Math.min(width+x-a,width*(.026+.018*(i%5)));
      return line(`M${a.toFixed(1)} ${b.toFixed(1)}q${(w/2).toFixed(1)} ${i%3-1} ${w.toFixed(1)} 0`,
        i%2?'#fff7ca3d':'#6b311b33',.45+(i%4)*.2);
    });
  }
  function spring(){
    const cap=box(23,32,62,19,6,'@steel',edge,3)+
      box(20,40,68,10,4,'@band',edge,2.4)+line('M24 42H83',cream,1.2)+
      path('M41 30V19H67V30L74 34H34Z','@steel',dark,2.5)+
      circle(54,19,16,'@band',edge,2.5)+circle(54,18,14,'@steel','#fff7dd',1.3)+
      circle(54,18,8,'#563b29',dark,2)+circle(54,20,6,'#d3b187')+
      line('M42 14q4-10 16-8','#fff8e3',2.2);
    // Two alternating runs, so the coil actually winds behind the piston.
    const rear='M84-5C98 8 49 10 31 18Q18 22 23 28';
    const front='M23 6C14-3 77-10 84-5';
    const link=i=>group(`translate(0 ${55+i*22})`,
      line(rear,'#702308',14)+line(rear,'#c2490e',9)+line(rear,'#fe8d31',2));
    const coil=i=>group(`translate(0 ${55+i*22})`,
      line(front,'#772509',14)+line(front,'@copper',10)+
      line('M23 4Q27-1 78-9','#ffa959',1.6)+line('M37-1L57-5','#fffed0',2.4));
    return repeat(4,link)+box(40,39,28,120,5,'@steel',dark,2.5)+
      box(35,106,38,48,5,'@steel',edge,2.5)+box(34,100,40,12,3,'@band',dark,2)+
      repeat(5,coil)+cap+group('rotate(180 54 99)',cap)+glint(62,52,5);
  }
  function strap(){
    const seam=d=>`<path d="${d}" fill="none" stroke="#ffe6af" stroke-width="2" stroke-dasharray="3 5"/>`;
    return path('M26 117L66 38Q77 6 118 8C155 10 158 55 152 99C150 125 127 135 96 120L50 120Z','@leather',dark,3.4)+
      path('M120 16C153 11 159 123 119 124C91 124 94 58 120 16Z','#743611',edge,3)+
      line('M118 119C145 125 156 57 137 25','#de8438',4)+
      line('M139 70C137 110 119 120 118 102Q119 84 130 83Q136 82 129 98','#d26a27',4)+
      path('M51 118L65 39Q76 5 117 9Q149 11 143 57Q143 24 120 28Q103 34 108 80Q111 117 122 123L84 117Z','@leather',edge,2.6)+
      line('M119 17Q148 22 146 69Q146 107 125 114','#ffb062',2)+
      seam('M111 113Q93 34 116 23')+
      path('M14 122L43 47Q55 12 76 12L119 8Q94 17 87 45L66 135Z','@hide',edge,3)+
      group('rotate(18 60 59)',grain(46,36,32,54,51))+
      line('M19 119L47 47Q59 15 76 16L105 12','#ffce86',2.9)+
      line('M65 121L86 40Q92 23 100 20','#83320d',3)+
      seam('M24 114L51 47Q64 18 79 18M62 116L80 45Q85 23 98 16')+
      repeat(4,i=>oval(40+6*i,101-16*i,2.3,3.6,dark,'#ffa855',1))+
      group('translate(23 72) rotate(15)',
        box(0,13,63,51,11,'none',dark,14)+box(0,13,63,51,11,'none','@trim',10)+
        box(0,11,63,51,11,'none','#ffe376',2.5)+
        line('M31 13V40',dark,8)+line('M31 12V37','#eba61f',5.4)+
        line('M7 8H39M-3 26V46M30 12V31','#fff6c4',2.4)+glint(56,10,7));
  }
  function rod(d,width=9){
    return line(d,'#103832',width+3)+line(d,'@tealRod',width);
  }
  function paw(x,y,s){
    return group(`translate(${x} ${y}) scale(${s})`,
      path('M-12 10C-19 4-9-5-4-8Q0-11 4-8C10-5 19 4 12 10Q8 14 0 10Q-8 14-12 10Z','@trim',edge,1.5)+
      [[-16,-8],[-6,-16],[6,-16],[16,-8]].map(([a,b])=>oval(a,b,4.3,5.7,'@bolt',edge)).join(''));
  }
  function basket(){
    return path('M13 48L44 14H191L157 48Z','#023d3621')+
      repeat(4,i=>rod(`M${51+i*43} 20l${i<2?3:-6} 78`,7))+
      repeat(4,i=>box(42,16+26*i,147-i*2,9,4,'@teal','#19392e',2))+
      rod('M190 17L180 94L149 131',10)+rod('M13 47L25 127L46 95L44 19',10)+
      rod('M172 37L164 110',7)+rod('M153 88L183 54',7)+
      path('M27 124L44 96H182L153 128Z','#22473a35')+
      repeat(6,i=>rod(`M${13+i*29} 49l${12.01-4*i} 80`,i===0||i===5?10:7))+
      box(14,84,144,8,4,'@teal','#143d37',2)+box(19,123,136,13,6,'@teal','#143d37',2)+
      path('M14 57Q0 57 6 44L34 12Q39 6 48 6H185Q202 6 194 21L168 51Q163 57 153 57ZM20 43H154L179 20H47Z','@teal','#193b2a',2.4)+
      line('M9 44L39 12H184Q194 12 190 18L162 47Q159 51 151 51H12','#81e4bf',3)+
      line('M41 10H158M12 49H107','#defdd8',1.7)+
      box(55,90,65,52,8,'@teal','#14392f',2.8)+line('M61 94H114','#a4edd1',2)+
      paw(87,120,1.12)+glint(36,47,7);
  }
  function weight(){
    return circle(80,39,27,'none',edge,21)+circle(80,38,27,'none','@trim',16)+
      line('M54 41Q51 11 81 10Q99 10 105 30','#fff4b7',3)+
      oval(80,167,69,24,'#975025',edge,3.2)+
      path('M11 162L25 85H135L149 162C149 193 11 193 11 162Z','@gold',edge,3.3)+
      path('M34 98L26 162Q43 174 51 172L55 102Z','#fff6834f')+
      repeat(9,i=>line(`M${26+i*.85} ${156-i*6}q51 24 ${105-i*1.7} 1`,i%2?'#fffa9540':'#a45a1440',1))+
      line('M14 161C14 189 146 189 146 161','#ffe692',2)+
      oval(80,84,55,18,'@trim',edge,3)+oval(80,83,53,16,'#f4b22c','#fff2a0',2.5)+
      path('M58 83Q58 55 80 54Q102 55 102 83Q80 90 58 83Z','@gold',edge,2.8)+
      line('M67 69Q70 59 80 59','#fffdd5',3)+glint(43,102,11);
  }
  function brace(){
    const beam=(x,y,angle,length)=>group(`translate(${x} ${y}) rotate(${angle})`,
      box(0,-15,length,33,13,'@band',dark,3)+
      box(1,-15,length-2,28,13,'@band','#c8aa8d',1)+
      line(`M13-11H${length-10}`,'#fff6dc',2.3)+grain(19,-8,length-34,14,22));
    return beam(24,124,-42,161)+beam(142,20,80,112)+beam(20,124,0,148)+
      box(70,115,67,15,7,'#784423','#f8e3c4',2)+box(71,116,65,10,5,'#57311e',dark,2)+
      [[23,124],[157,125],[142,23]].map(([x,y])=>circle(x,y,20,'@band',edge,2.8)+stud(x,y,12)).join('')+
      glint(136,17,6);
  }
  function chute(){
    const fastener=x=>group(`translate(${x} 0)`,
      path('M-11 24Q8 40 8 77Q9 109-7 132H12Q26 99 25 75Q24 45 8 24Z','@hide',edge,2.5)+
      line('M1 29Q17 53 15 81Q14 113 3 128','#ffc879',4.7)+
      [25,125].map((y,i)=>group(`translate(2 ${y}) rotate(${i?10:-10})`,
        box(-14,-8,30,19,4,'@trim',dark,2.5)+box(-7,-2,16,7,2,'#87410c',edge,1.5)+
        line('M-10-5H10M0-2V4','#fff3a5',2))).join(''));
    return group('rotate(-10 100 80)',
      path('M36 23H161C208 25 203 130 160 133H36Z','@red',edge,3.5)+
      line('M43 30L165 28Q176 29 181 43','#ffad68',4)+
      line('M52 127H156Q171 127 177 115','#6f1612',4)+
      grain(48,35,128,84,73)+
      oval(38,78,32,55,'@red',dark,3.5)+oval(38,78,26,48,'#93110c',edge,2.6)+
      path('M49 110C28 133 15 95 21 64C26 34 49 34 52 71C54 103 39 115 33 90C29 70 37 57 42 76',
        'none','#f9613c',7)+line('M26 52C31 39 42 37 48 54','#ffb171',2.5)+
      fastener(59)+fastener(151)+
      group('translate(116 72) scale(.85)',
        line('M-35 0L-2 42L35 0M-14 0L0 42L14 0',cream,3.3)+
        path('M-37 5C-35-43 35-43 37 5Q26-5 14 4Q1-5-14 4Q-26-5-37 5Z',cream)+
        line('M-13 6Q-16-24 0-30Q17-23 13 6','#bc331e',2.7)+oval(0,42,7,5,cream)));
  }

  // The same striped carton and tab are used on the intact and sprung lids.
  function wedge(){
    return path('M-49 12Q-53 16-44 16H45Q54 16 51 11Q40-6 3-15Q-3-16-9-11Z',
      '#ffbd3b','#bc3219',5)+line('M-9-7Q22-5 36 13','#d7421f',4)+
      [[-24,8,6],[-4,2,6],[14,8,7]].map(([x,y,r])=>oval(x,y,r,4.5,'#d52615')).join('')+
      oval(-6,10,4,2.6,'#5b9239');
  }
  function cartonFront(){
    return path('M4 43L22 49H278L296 43V84L276 96H23L4 85Z','@red',edge,3)+
      path('M23 53H278V95H23Z','@white')+
      repeat(3,i=>box(60+i*72,52,36,43,0,'@red'))+
      path('M5 46L22 52V94L5 84ZM295 45L278 52V94L295 84Z','#641e1166')+
      grain(25,55,248,38,76)+line('M6 47L23 54H277L294 47','#7f2b0c',2.5)+
      line('M23 91H276','#71361144',3)+line('M138 62H162','#59220d',5)+
      path('M129 52H171L166 62H134Z','@white','#b2673b',1.5)+line('M135 55H166',cream,2.2);
  }
  function lid(){
    return path('M5 45L58 5H242L295 45L278 54H22Z','@white',edge,3.4)+
      path('M6 44L59 6H85L42 53H22ZM294 44L241 6H215L258 53H278Z','@red')+
      path('M58 5H242L257 17H43Z','#fffce53b')+
      group('translate(150 29) scale(1.06 1.08)',wedge())+
      line('M6 44L23 52H277L294 44M56 8H241','#fffad6',2.7)+
      grain(56,11,185,36,63);
  }
  function closed(){return cartonFront()+lid();}
  function open(){
    return group('translate(0 144)',cartonFront())+
      path('M4 188L38 96H262L296 188L277 197H23Z','@wood',dark,3.7)+
      path('M16 182L49 106H251L284 182L268 186H32Z','#aa4c1c',edge,2)+
      path('M17 181L57 136H243L283 181L268 187H35Z','#f0b05d')+
      oval(150,160,89,19,'#a34f184d')+
      line('M4 187L22 196H278L296 187','#ffe9bb',5)+
      line('M13 182L45 106M288 182L255 106','#ffeeba',3)+
      path('M39 98L15 27L28 7H271L285 27L261 98Z','@red',edge,3.5)+
      path('M41 94L20 31L29 12H271L279 31L259 94Z','@hide',edge,2)+
      path('M52 91L39 37H261L247 91Z','#ffd893')+
      path('M41 93L14 29L29 11H271L286 29L260 93L250 76L267 36H33L51 76Z','@white',edge,2.6)+
      repeat(3,i=>path(`M${50+72*i} 12h38l-3 24h-38Z`,'@red'))+
      line('M32 15H269M49 90H253','#ffeac1',3)+grain(58,40,184,46,80);
  }
  function pizza(){
    const pepper=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/12})`,
      oval(0,2,12,9,'#a4410c')+oval(0,0,12,9,'@red','#c23f1d',1.4)+
      line('M-5-5l4-1M4-2h2M-5 2h1','#ffab66',2.1));
    const basil=(x,y,a)=>group(`translate(${x} ${y}) rotate(${a})`,
      path('M0 0Q-19 4-19-10Q-5-11 0 0Q3-16 17-11Q14 2 0 0Z','#358a26','#266234',1.2)+
      line('M-14-8L-3-2M10-8L2-1','#aac951',1.5));
    return oval(100,82,96,62,'@crust',edge,3.5)+
      oval(100,72,96,62,'@crust','#994018',2.5)+
      oval(100,72,84,52,'#d8471f','#ae3e0d',2.4)+
      oval(100,72,80,48,'@cheese','#ff9d26',1.5)+
      line('M100 24V118M31 48L169 96M32 96L168 48','#c5682159',2.3)+
      [[50,64,12],[73,40,10],[121,41,11],[148,68,13],[126,98,12],[74,98,13],[97,69,12]]
        .map(args=>pepper(...args)).join('')+
      basil(73,72,-39)+basil(118,81,27)+basil(100,45,-16)+
      [[41,82],[141,51],[103,107],[146,87],[85,84],[106,51]].map(([x,y])=>oval(x,y,4,3,'#fff0a9')).join('')+
      line('M15 58Q38 15 99 16M110 15Q151 20 171 37','#fff0a8',4)+
      line('M32 109Q88 154 164 118','#ffc757',3)+
      line('M24 49L29 44M44 33L50 32M113 18L116 18M159 104L161 103M37 107L41 110','#ba6020',2.7);
  }
  function seesaw(){
    return box(3,5,894,52,11,'@wood',edge,4.7)+
      box(8,8,884,41,8,'@white',edge,2.8)+
      repeat(8,i=>path(`M${24+108*i} 48l23-39h51l-23 39Z`,'@red'))+
      box(8,8,884,39,8,'none','#f8bd6a',2.6)+
      grain(13,11,870,35,105)+
      line('M16 10H882','#fff6bd',3.3)+line('M16 50H883','#8b3b11',3.2)+
      line('M44 18H231M280 18H625M693 18H859','#fffbe489',2)+
      [4,844].map(x=>group(`translate(${x} 5)`,
        box(0,0,52,49,8,'@wood',edge,2.8)+line('M4 34V8Q4 4 9 4H46','#ffdc85',3)+
        grain(4,5,40,43,13)+stud(26,23,14))).join('');
  }
  function pivot(){
    return path('M7 105L67 20Q90-6 113 20L173 105Q180 116 167 116H13Q1 115 7 105Z',
      '@leather',dark,4)+
      path('M12 102L69 22Q90 0 111 22L168 102Q172 110 161 110H19Q7 110 12 102Z',
        '@wood','#6f3519',2.5)+
      grain(46,61,89,43,89)+
      repeat(8,i=>line(`M${56-4*i} ${61+6*i}q28 ${4-i} 51 0t${19+8*i} 0`,
        i%2?'#fffbb342':'#8030003d',.7+i%2))+
      oval(97,87,17,6,'none','#95441877',1.4)+oval(97,87,11,3.4,'#c36822a8','#ffd79277',1.7)+
      line('M15 102L71 25Q89 5 109 24L164 102','#ffd389',4)+
      line('M20 108H161','#ffae45',2.6)+
      circle(90,36,24,'@trim',edge,2.8)+stud(90,36,19)+glint(82,27,5)+
      stud(36,95,5)+stud(144,95,5);
  }

  const pieces={
    spring:[108,198,spring],strap:[160,160,strap],basket:[200,150,basket],
    weight:[160,200,weight],brace:[180,150,brace],chute:[200,160,chute],
    closed:[300,100,closed],open:[300,240,open],pizza:[200,150,pizza],
    seesaw:[900,60,seesaw],pivot:[180,120,pivot]
  };
  let serial=0;
  const cache=new Map();
  window.PizzaArt=key=>{
    if(!Object.hasOwn(pieces,key))return '';
    const [w,h,draw]=pieces[key];
    if(!cache.has(key))cache.set(key,draw());
    const id='slice-'+(++serial)+'-';
    const used=new Set();
    const art=cache.get(key).replace(/@(\w+)/g,(_,name)=>{
      used.add(name);
      return 'url(#'+id+name+')';
    });
    const defs=Array.from(used,name=>paint(name,id+name)).join('');
    const scale=Math.max(2,Math.ceil(360/w));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w*scale}" height="${h*scale}" viewBox="0 0 ${w} ${h}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${art}</svg>`;
  };
})();
