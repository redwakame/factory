/* The board is drawn from game state. Positions are in half-tile units. */
(() => {
  'use strict';
  let {board,colors,euro,labels,ownerTags}=window.Paris;
  let egypt=false,revision=0,sprites={};
  const banks=new Map();
  const washes=['#ff9c8c','#96ceff','#80dfa9','#d9a7f7'];
  const badge=id=>ownerTags[id][document.documentElement.lang==='en'?1:0];
  const spiritGlow={luck:'#fff09cd9',jinx:'#efd5ffd9',keeper:'#9cffd9ed'};
  const facadeAura={luck:'#ffdf48',jinx:'#6b579a'};
  const buildings=[['land',1.15],['cottage',1.22],['house',1.54],['hotel',1.87]];
  const tokenEdges={barrier:'#a03d28',redlight:'#a03d28'};
  const pinEdge={luck:'#b8650f',jinx:'#5c298c',keeper:'#14745d',mystery:'#194268'};
  function mapPins(g){
    const pins=[...g.walkers];
    if(g.pickup)pins.push([g.pickup.i,'mystery']);
    return pins;
  }
  async function loadSprites(key){
    const art={},loaded={};
    if(key==='shared'){
      for(let i=0;i<4;i++)art['pawn'+i]=mascot(i);
      for(const k of ['police','bag','home','jail','chance','fate',...Object.keys(pinEdge),...Object.keys(tokenEdges)])art[k]=icon(k);
    }else{
      const draw=key==='egypt'?window.egyptScenery:window.scenery;
      for(const type of ['tree','cottage','house','hotel']){
        for(let n=0;n<(type==='tree'?3:6);n++)art[type+n]=draw(type,n);
      }
      for(const kind of Object.keys(facadeAura)){
        for(const type of ['cottage','house','hotel'])art[type+kind]=draw(type,kind);
      }
      if(key==='egypt'){
        for(const k of ['pyramids','obelisk','sailboat','temple','sphinx'])art[k]=draw(k);
        for(let d=0;d<4;d++)art['landmark'+d]=draw('landmark',d);
      }else{
        art.tower0=draw('tower');
        art.tree=icon('tree');
      }
    }
    await Promise.all(Object.entries(art).map(([key,svg])=>new Promise((resolve,reject)=>{
      const img=new Image();
      // The Giza skyline is wider than the individual lot sprites.
      const width=key==='pyramids'?640:320,height=key==='tower0'?440:width;
      img.onload=()=>{
        const c=document.createElement('canvas');
        c.width=width;c.height=height;
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        loaded[key]=c;
        resolve();
      };
      img.onerror=reject;
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="'+width+'" height="'+height+'" '));
    })));
    if(key!=='shared')return loaded;
    for(const [kind,color] of Object.entries(facadeAura)){
      const glow=document.createElement('canvas');
      glow.width=glow.height=192;
      const c=glow.getContext('2d'),halo=c.createRadialGradient(96,96,29,96,96,96);
      halo.addColorStop(0,kind==='luck'?'#fffdd8':'#44416c');
      halo.addColorStop(.45,color+'dc');halo.addColorStop(1,color+'00');
      c.fillStyle=halo;c.fillRect(0,0,192,192);
      loaded['aura'+kind]=glow;
    }
    return loaded;
  }
  // Rapid trips between chapter cards must not mix two sets of images.
  async function prepare(chapter='paris'){
    const request=++revision;
    const bundles=await Promise.all(['shared',chapter].map(key=>{
      if(!banks.has(key))banks.set(key,loadSprites(key).catch(error=>{banks.delete(key);throw error;}));
      return banks.get(key);
    }));
    if(request!==revision)return;
    egypt=chapter==='egypt';
    ({board,colors,euro,labels,ownerTags}=egypt?window.Egypt:window.Paris);
    decks=board.filter(isDeck);
    sprites=Object.assign({},...bundles);
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  // Set lots back along the outside normal. The lower two streets need
  // additional clearance so even the tallest roof doesn't hide a road sign.
  const lots=board.filter(t=>t.kind==='plot').map(t=>{
    const back=t.y<0, offset=t.i===1?1.78:back?1.30:1.90;
    return {x:t.x+(t.x<10?-offset:offset),y:t.y+(back?-offset:offset),i:t.i};
  });
  const decor=[
    ['tower0',-2.78,-3.86,2.36],['tree',.76,-6.05,1.25],
    ['tree',-2.45,2.9,1.54],['tree0',-3.17,3.2,.88],
    ['tree',10,.5,2.65],['tree',6,2,1.27],['tree',14,2,1.27],
    ['tree',7,-11.7,1.3],['tree',13,-11.7,1.3],
    ['tree',23.65,1,1.67],['tree',10,13.5,1.67]
  ];
  let seed=378;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const near=(x,y,a,b)=>Math.hypot(x-a,(y-b)*.5);
  for(let k=0;k<440;k++){
    const x=rand()*36-8,y=rand()*32-12;
    if(near(x,y,21.45,0)<1.65||decor.some(([,a,b,w])=>near(x,y,a,b)<.76+w/2))continue;
    if([...board,...lots].some(t=>near(x,y,t.x,t.y)<1.76)) continue;
    decor.push([k%6?'tree'+k%3:'tree',x,y,.62+rand()*.65]);
  }
  // Both maps use the same street grid. In Egypt the river runs underneath
  // the bridges at the two markets and bends west behind the start.
  function nileX(y){
    const t=Math.min(Math.abs(y)/9,1);
    return 6.4+3.6*t*t*(3-2*t);
  }
  const nileDecor=[
    ['pyramids',-2.58,-3.91,3.33],['tree1',-4.35,-2.9,1.28],
    ['tree0',-2.45,3.3,1.67],['tree1',-1.65,3.8,1.08],
    ['pyramids',11.6,1.4,4.12],['sphinx',14.6,1.52,1.86],
    ['obelisk',5.15,.92,1.94],['tree1',4.61,1.65,.87],
    ['tree0',4.85,-2.5,1.16],['tree2',8.1,.2,1.4],
    ['tree1',8.63,1.47,.89],['tree0',12.15,-4.72,1.18],
    ['sailboat',nileX(3),3,1.36],['sailboat',nileX(-4),-4,1.55],
    ['sailboat',nileX(14),14,1.28],['sailboat',nileX(-14),-14,1.31],
    ['sphinx',16,-12.5,2.5],['obelisk',4,-11,1.85],
    ['tree1',21,-6.2,1.73],['temple',23.73,6,3.21],
    ['obelisk',24.04,.75,2.83],['temple',5.9,15,3.32],['tree2',13.3,14,1.67]
  ];
  for(const [type,x,y,size] of decor){
    if(!type.startsWith('tree')||Math.abs(x-nileX(y))<2.1)continue;
    if(nileDecor.some(([,a,b,s])=>near(x,y,a,b)<.71+s/2))continue;
    nileDecor.push([type==='tree'?'tree1':type,x,y,.84*size]);
  }
  const tileStyles={
    start:['#ffe98f','★'],chance:['#ffb416','chance'],fate:['#bc7aff','fate'],
    shop:['#7ec8be','bag'],jail:['#91a4bd','jail']
  };
  const isDeck=t=>t.kind==='chance'||t.kind==='fate';
  let decks=board.filter(isDeck);
  function poly(c,pts,fill,stroke=null,line=1) {
    c.beginPath();
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke();}
  }
  function diamond(c,x,y,w,fill,stroke=null,l=1){
    poly(c,[[x-w,y],[x,y-w/2],[x+w,y],[x,y+w/2]],fill,stroke,l);
  }
  function crown(c,x,y,width){
    c.save();
    c.translate(x,y);c.scale(width/32,width/32);
    c.lineJoin='round';
    for(const [a,b] of [[-20,5],[20,-6]]){
      poly(c,[[a-4,b],[a-1,b-1],[a,b-6],[a+1,b-1],[a+4,b],[a+1,b+1],[a,b+6],[a-1,b+1]],
        '#fffde1','#db8915',1);
    }
    poly(c,[[-15,-7],[-7,-1],[0,-11],[7,-1],[15,-7],[11,9],[-11,9]],
      '#ffcd30','#733611',2);
    poly(c,[[-11,5],[11,5],[11,9],[-11,9]],'#fff195','#9b4f10',1.25);
    poly(c,[[0,-5],[3,0],[0,4],[-3,0]],'#ef3943','#fff9c9',1);
    c.restore();
  }
  function image(c,key,x,y,w){
    const s=sprites[key]; if(s)c.drawImage(s,x-w/2,y-w*s.height/s.width,w,w*s.height/s.width);
  }
  function label(c,txt,x,y,size,fg,bg,edge,owner=-1){
    c.font='bold '+size+(owner<0?'px Georgia, serif':'px system-ui, sans-serif');
    c.textBaseline='middle';c.textAlign='center';
    const w=c.measureText(txt).width+size*.82;
    c.beginPath();c.roundRect(x-w/2,y-size*.68,w,size*1.36,4);
    c.fillStyle=bg;c.fill();
    if(owner===0){
      c.strokeStyle='#76242b';c.lineWidth=5;c.stroke();
    }
    c.strokeStyle=edge;c.lineWidth=owner===0?3:1.5;c.stroke();
    c.fillStyle=fg;c.fillText(txt,x,y+1);
  }
  function deckSign(c,t,x,y,size,withIcon){
    const chance=t.kind==='chance',gold=chance?'#ffcf51':'#eed3ff';
    const caption='#'+(t.i+1)+' '+labels[t.kind][document.documentElement.lang==='en'?1:0];
    const iconSpace=withIcon?size*1.85:0;
    c.font='bold '+size+'px system-ui, sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    const half=(c.measureText(caption).width+size*.95+iconSpace)/2;
    const top=y-size*.81,bottom=y+size*.81;
    c.beginPath();c.roundRect(x-half,top,2*half,bottom-top,size*.42);
    c.fillStyle=chance?'#773909':'#4c2871';c.fill();
    c.strokeStyle=gold;c.lineWidth=1.8;c.stroke();
    c.fillStyle='#fff9e4';c.fillText(caption,x+iconSpace*.48,y+.5);
    if(withIcon)image(c,t.kind,x-half+iconSpace*.63,y+size*.75,size*1.56);
    return {i:t.i,bounds:[x-half,top,x+half,bottom]};
  }
  function surface(el){
    const c=el.getContext('2d');
    const w=el.clientWidth,h=el.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
    const a=Math.round(w*ratio),b=Math.round(h*ratio);
    if(el.width!==a || el.height!==b){el.width=a;el.height=b;}
    c.setTransform(ratio,0,0,ratio,0,0);
    return {c,w,h};
  }
  function mini(canvas,g,big=false) {
    const {c,w,h}=surface(canvas);
    const cell=Math.min((w-13)/22,(h-11)/14);
    const x=t=>w/2+(t.x-10)*cell,y=t=>h/2+t.y*cell*.64;
    c.fillStyle=egypt?'#f3c57b':'#b5d69a';c.fillRect(0,0,w,h);
    if(egypt){
      c.beginPath();
      for(let j=-35;j<=35;j++)c.lineTo(x({x:nileX(j)}),y({y:j}));
      c.lineWidth=1.9*cell;c.strokeStyle='#31aab5';c.stroke();
    }else{
      c.fillStyle='#84c7df';c.fillRect(0,0,w,Math.max(3,y({y:-11.5})));
    }
    c.lineJoin='round';c.beginPath();
    board.forEach(t=>c.lineTo(x(t),y(t)));c.closePath();
    c.strokeStyle='#817350';c.lineWidth=cell*1.24+1;c.stroke();
    c.strokeStyle='#fff6d8';c.lineWidth=cell*1.18;c.stroke();
    for(const t of board){
      const owner=g.estate[t.i].owner;
      const bg=colors[owner]||(tileStyles[t.kind]||['#ffefd1'])[0];
      if(owner<0)diamond(c,x(t),y(t),cell*.95,bg,'#967957',.6);
      else{
        const d=Math.max(4,cell*.93);
        c.fillStyle=bg;c.fillRect(x(t)-d/2,y(t)-d/2,d,d);
        c.strokeStyle=owner===0?'#ffdc4a':'white';c.lineWidth=owner===0?2:1;
        c.strokeRect(x(t)-d/2,y(t)-d/2,d,d);
      }
      if(big&&cell>12){
        c.fillStyle=owner<0?'#2f3552':'white'; c.font='bold 10px sans-serif';
        c.textAlign='center'; c.textBaseline='middle';
        c.fillText(owner<0?t.i+1:g.estate[t.i].landmark?'★':badge(owner)[0],x(t),y(t));
      }
      const token=g.blocks?.has(t.i)?'barrier':g.road?.get(t.i);
      if(big&&token&&cell>7){
        c.beginPath();c.arc(x(t)+cell*.62,y(t),Math.max(2,cell*.18),0,Math.PI*2);
        c.fillStyle=tokenEdges[token];c.fill();c.strokeStyle='#fff9dd';c.lineWidth=1;c.stroke();
      }
    }
    // Use the actual tile location, rather than placing the two decks at
    // the centre of the mini-map. Tiny maps still get contrasting markers.
    for(const t of decks){
      const size=clamp(cell*1.65,9,28);
      const dx=t.x<10?1:-1,dy=t.y<0?1:-1;
      const cx=x(t)+dx*size*.8,cy=y(t)+dy*size*.35;
      if(big&&cell>=8){
        deckSign(c,t,w/2,h/2-dy*clamp(cell,10,17),clamp(cell*.90,10,15),true);
      }
      image(c,t.kind,cx,cy+size*.5,size);
    }
    const markers=[];
    for(const [i,kind] of mapPins(g)){
      const t=board[i],size=clamp(cell*2.35,big?18:10,34);
      const a=x(t),b=y(t),dx=Math.sign(t.x-10),dy=Math.sign(t.y);
      // Keep adjacent pins spread out, including those around a corner.
      let px,py;
      for(const [ox,oy] of [[.51,.68],[1.36,.55],[.1,1.6],[2.25,.75],[-.65,1.7],[-.65,-.85]]){
        px=clamp(a+dx*size*ox,size*.54,w-size*.54);
        py=clamp(b+dy*size*oy,size*.54,h-size*.54);
        if(markers.every(m=>Math.hypot(m.x-px,m.y-py)>size))break;
      }
      c.beginPath();c.moveTo(a,b);c.lineTo(px,py);
      c.lineWidth=1.8;c.strokeStyle=pinEdge[kind];c.stroke();
      c.beginPath();c.arc(px,py,size*.49,0,2*Math.PI);
      c.fillStyle=spiritGlow[kind]?'#fffadc':'#ffe06d';c.fill();
      c.strokeStyle=pinEdge[kind];c.lineWidth=1.4;c.stroke();
      image(c,kind,px,py+size*.5,size);
      markers.push({i,x:px,y:py});
    }
    if(big){
      // The modal already exposes accessible buttons for all the lots.
      canvas.onclick=e=>{
        const rect=canvas.getBoundingClientRect();
        const distance=m=>Math.hypot(e.clientX-rect.left-m.x,e.clientY-rect.top-m.y);
        const hit=markers.sort((a,b)=>distance(a)-distance(b))[0];
        if(hit&&distance(hit)<=22)
          canvas.parentElement.querySelector('[data-go="tile-'+hit.i+'"]')?.click();
      };
    }
    for(const p of g.players.filter(p=>!p.out).sort((a,b)=>(a.id===g.turn)-(b.id===g.turn))){
      const t=board[p.pos];
      c.beginPath();c.arc(x(t),y(t),big?8:5,0,2*Math.PI);
      c.strokeStyle=g.turn===p.id?'#fff080':'white';c.lineWidth=g.turn===p.id?3:2;c.stroke();
      c.fillStyle=colors[p.id];c.fill();
    }
  }
  function grass(){
    const el=document.createElement('canvas');el.width=el.height=256;
    const c=el.getContext('2d');
    c.fillStyle='#b8d88e';c.fillRect(0,0,256,256);
    for(let n=0;n<6600;n++){
      const x=rand()*256,y=rand()*256;
      c.fillStyle=n%2?'rgba(68,125,49,.075)':'rgba(255,249,162,.22)';
      c.fillRect(x,y,1+rand()*3,1.5);
      if(n%135===0){
        c.fillStyle='#91bd6c';c.fillRect(x,y,1.5,3);c.fillRect(x+2,y+1,1.5,2);
        if(n%270===0){c.fillStyle='#fffdc0';c.fillRect(x-1,y,2.5,2);}
      }
    }
    return el;
  }
  function sand(){
    const el=document.createElement('canvas');el.width=el.height=384;
    const c=el.getContext('2d');
    c.fillStyle='#f5ce89';c.fillRect(0,0,384,384);
    // Soft dune crests and wind ripples tile without seams.
    for(let row=0;row<6;row++){
      const y=28+row*64,x=row%2?245:18;
      for(let k=-1;k<=1;k++){
        const a=x+384*k;
        c.beginPath();c.moveTo(a,y+19);c.quadraticCurveTo(a+118,y-27,a+254,y+12);
        c.quadraticCurveTo(a+123,y-4,a+86,y+16);c.closePath();
        c.fillStyle='#d88e401c';c.fill();
        c.beginPath();c.moveTo(a,y+19);c.quadraticCurveTo(a+118,y-27,a+254,y+12);
        c.strokeStyle='#fff3bd88';c.lineWidth=2;c.stroke();
      }
    }
    for(let i=0;i<6800;i++){
      const x=rand()*384,y=rand()*384;
      c.fillStyle=i%2?'#ca6f2421':'#fff3ca55';c.fillRect(x,y,rand()*4,1.3);
      if(i%290===0){
        c.fillStyle='#c77b4261';c.fillRect(x,y,5,2);c.fillRect(x+7,y+3,3,2);
        c.fillStyle='#fff4c6a8';c.fillRect(x,y-1,4,1);
      }
    }
    return el;
  }
  function nile(c,X,Y,u){
    c.save();
    c.translate(X(0),Y(0));c.scale(u,u);
    c.beginPath();
    for(let j=-50;j<=50;j+=.5)c.lineTo(nileX(j),j/2);
    c.lineJoin='round';
    for(const [width,col] of [[3.16,'#d8b668'],[3.08,'#a7bc67'],[2.8,'#699e55'],[2.48,'#44875b'],
      [2.36,'#fff4c7'],[2.29,'#83e1c4'],[2.05,'#36c0bc'],[1.76,'#23a8b7'],[1.18,'#2399b5']]){
      c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
    // Use board-space positions so the ripples remain fixed when panning.
    for(let i=-120;i<=120;i++){
      const y=i*.21,dx=Math.sin(i*3.72);
      c.fillStyle=i%3?'#b2f6eb90':'#15759c99';
      c.fillRect(nileX(y)+dx*.86-.08,y/2,.12+Math.abs(i%5)*.035,.033);
      if(i%4===0){
        c.fillStyle='#317957';
        const x=nileX(y)+Math.sign(dx||1)*1.37;
        c.fillRect(x,y/2,.03,.095);c.fillRect(x+.05,y/2-.06,.03,.13);
        c.fillStyle='#e3ef8b';c.fillRect(x+.015,y/2,.02,.065);
      }
    }
    for(const s of [-1,1]){
      const y=5*s;
      diamond(c,10,y,1.66,'#985329','#784535',.04);
      diamond(c,10,y-.09,1.66,'#c88c4e','#ffd786',.04);
      for(let j=-4;j<=4;j++){
        c.beginPath();c.moveTo(10+j*.36,y-.09-(1.66-Math.abs(j)*.36)/2);
        c.lineTo(10+j*.36,y-.09+(1.66-Math.abs(j)*.36)/2);
        c.lineWidth=.024;c.strokeStyle='#875138';c.stroke();
      }
    }
    c.restore();
  }
  function gardens(c,X,Y,u){
    // Low stone promenades and clipped flower beds behind the monuments.
    for(const [a,b,r] of [[-2.78,-3.86,1.53],[10,.5,3.42]]){
      const x=X(a),y=Y(b);
      diamond(c,x,y,r*u,'#e6cf99','#b59c6b',1);
      diamond(c,x,y,r*u*.92,null,'#fdf3cd',2);
      if(a<0)continue;
      for(const dx of [-1,1])for(const dy of [-1,1]){
        const cx=x+dx*u*.82,cy=y+dy*u*.41;
        diamond(c,cx,cy,u*1.32,'#589268','#3e734e');
        diamond(c,cx,cy,u*1.17,'#96c971','#cfeb9d');
        diamond(c,cx,cy,u*.48,'#89b959','#6b9859');
      }
      diamond(c,x,y,u*1.14,'#e6cf99','#fff1d4');
    }
  }
  function river(c,w,Y,X,u){
    // The Seine runs behind the northern stretch of the board.
    const y=Y(-12.38);
    if(y<0)return;
    const north=y-2.15*u;
    const water=c.createLinearGradient(0,north,0,y);
    water.addColorStop(0,'#63afcf');water.addColorStop(.8,'#93d4e5');water.addColorStop(1,'#67a7c7');
    c.fillStyle=water;c.fillRect(0,north,w,2.15*u);
    c.fillStyle='#c4af92';c.fillRect(0,north-u*.12,w,u*.12);
    c.fillStyle='#ffe4c8';c.fillRect(0,north-u*.14,w,u*.05);
    if(north>0){
      for(let i=-4;i<10;i++){
        const x=X(3.62*i);
        if(x<-u||x>w+u)continue;
        image(c,(i%2?'house':'hotel')+Math.abs(i%6),x,north-.16*u,1.95*u);
        image(c,'tree1',x+1.3*u,north-.18*u,.8*u);
      }
    }
    for(let i=-120;i<120;i++){
      const x=X((i*19%23)+i*.08);
      c.fillStyle=i%2?'#b1e5f0':'#64b1d5';
      c.fillRect(x,y-u*(.2+Math.abs(i*11%27)*.071),u*(.14+Math.abs(i%7)*.08),2);
    }
    c.fillStyle='#978f7e';c.fillRect(0,y,w,u*.13);
    for(let i=-60;i<108;i++){
      const x=X(i*.52);
      if(x<-u||x>w)continue;
      c.fillStyle='#e8d5b1';c.fillRect(x,y-u*.05,.52*u-1,u*.12);
      c.fillStyle='#ffefcb';c.fillRect(x,y-u*.06,.52*u-1,u*.048);
    }
    c.save();c.translate(X(10.12),y-u*.36);c.scale(u/100,u/100);
    c.fillStyle='#f6ffff'; c.fillRect(-110,14,130,3);
    poly(c,[[-61,0],[72,0],[54,16],[-50,16]],'#fdf4df','#406780',2);
    c.fillStyle='#c14d34';c.fillRect(-53,9,111,4);
    c.fillStyle='#f6f1d7';c.fillRect(-39,-19,77,19);
    c.fillStyle='#375977';for(let n=-36;n<38;n+=12)c.fillRect(n,-15,9,11);
    c.fillStyle='#ee5650';c.fillRect(-43,-22,83,4);
    c.restore();
  }
  function pathTile(c,t,x,y,u,owner,token,blockOwner,backwards){
    const [bg,mark]=tileStyles[t.kind]||[egypt?'#fff4d5':'#ffefd9',''];
    const deck=t.kind==='chance'||t.kind==='fate';
    const edge=colors[owner]||(deck?(t.kind==='chance'?'#9a4909':'#592b8c'):egypt?'#9b5c33':'#af9470');
    diamond(c,x,y+u*.082,u,egypt?'#b76332':'#b59675',egypt?'#78422c':'#917959');
    diamond(c,x,y,u,washes[owner]||bg,edge,owner>=0?4:deck?3:1.2);
    diamond(c,x,y,u*.91,null,owner===0?'#ffe364':deck?'#fff4bb':'#ffffffbf',owner===0?3:1.8);
    if(blockOwner!=null){
      const split=mark.length>1, size=Math.max(22,u*.72);
      const cx=x+(split?.34:0)*u;
      if(split)image(c,mark,x-u*.34,y+.21*u,u*.62);
      image(c,'barrier',cx,y+size*.12,size);
      label(c,badge(blockOwner),cx,y+.19*u,clamp(u*.23,10,16),'white',colors[blockOwner],'#fff9dd',blockOwner);
      return;
    }
    if(owner>=0){
      const size=clamp(u*(token?.24:.32),11,21);
      label(c,badge(owner),x-(token?u*.3:0),y,size,'white',edge,owner===0?'#ffe364':'white',owner);
      if(!token)return;
      x+=u*.36;
      u*=.75;
    }
    if(token){
      // Split a special tile in two. On ordinary streets use the arrow's space.
      const cx=x+(mark?u*.35:0),size=Math.max(18,u*(mark?.54:.69));
      c.beginPath();c.arc(cx,y,size*.54,0,Math.PI*2);
      c.fillStyle='#fffbee';c.fill();c.strokeStyle=tokenEdges[token];c.lineWidth=1.7;c.stroke();
      image(c,token,cx,y+size*.49,size);
      if(!mark)return;
      x-=u*.30;
      u*=.81;
    }
    if(mark.length>1){
      const size=deck ? .9 : .74;
      image(c,mark,x,y+u*size*.42,u*size);
    }
    else if(mark){
      c.font='900 '+(u*.72)+'px Georgia,serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#28465888';
      c.fillText(mark,x+1,y+u*.054);
      c.fillStyle=t.kind==='start'?'#bc6c18':'white';c.fillText(mark,x,y);
    }else{
      const b=board[(t.i+(backwards?board.length-1:1))%board.length];
      c.save();c.translate(x,y);c.scale(u*(b.x-t.x),u*(b.y-t.y)*.5);
      poly(c,[[.14,-.18],[.44,.44],[-.18,.14],[.1,.1]],backwards?'#9f4a30':egypt?'#61968e':'#c5a988');
      c.restore();
    }
  }
  function frontage(c,lot,x,y,u,owner){
    const t=board[lot.i],dx=t.x-lot.x,dy=t.y-lot.y;
    const mid=x+dx*u*.5,base=y+dy*u*.25;
    // A small matching doorstep marks the shared edge of the land and its tile.
    const step=(a,b)=>[mid+u*(dx*a+dy*b),base+u*.5*(dy*a-dx*b)];
    const length=.5-.38/Math.abs(dx),width=.21/Math.abs(dx);
    poly(c,[step(-length,-width),step(-length,width),step(length,width),step(length,-width)],
      colors[owner]||'#e7cb9e',owner<0?'#ac875c':'#fff6da',1.1);
  }

  // A pin points from the park to the tile. Keep the roadblock, owner
  // and house visible, including both sides of a sharp corner.
  function pinLayout(t,x,y,u){
    const corner=Math.abs(t.y)===1;
    const size=clamp(u*(corner?.82:.96),26,96);
    const side=Math.sign(10-t.x),dir=-Math.sign(t.y);
    const px=x+side*(corner?.84:Math.abs(t.y)===9?.37:.69)*u;
    const py=y+dir*(corner?.02:.84)*u;
    return {px,py,size};
  }
  function drawPin(c,t,kind,x,y,u,wave){
    const edge=pinEdge[kind];
    const {px,py,size}=pinLayout(t,x,y+wave,u);
    const halo=c.createRadialGradient(px,py,size*.3,px,py,size*.77);
    halo.addColorStop(0,'#ffffee');halo.addColorStop(.5,spiritGlow[kind]||'#ffd03fec');
    halo.addColorStop(1,'#ffffff00');
    c.fillStyle=halo;c.fillRect(px-size,py-size,size*2,size*2);
    c.save();c.translate(px,py);
    const dx=x-px,dy=y-py;
    c.rotate(Math.atan2(dy,dx));
    const tip=Math.hypot(dx,dy)-u*.28;
    poly(c,[[tip,-.02*size],[.23*size,-.21*size],[.23*size,.21*size]],'#fff6c8',edge,2);
    c.restore();
    c.beginPath();c.arc(px,py,size*.49,0,Math.PI*2);
    c.fillStyle=spiritGlow[kind]?'#fff9d9':'#ffdf69';
    c.fill();c.lineWidth=2;c.strokeStyle=edge;c.stroke();
    image(c,kind,px,py+size*.48,size);
    if(!spiritGlow[kind]){
      const s=size*.15,a=px+size*.35,b=py-size*.38;
      poly(c,[[a,b-s],[a+s*.27,b-s*.26],[a+s,b],[a+s*.27,b+s*.26],
        [a,b+s],[a-s*.27,b+s*.26],[a-s,b],[a-s*.27,b-s*.26]],'#fffbd0','#b86208',1.1);
    }
    const half=Math.max(20,size*.48);
    return {i:t.i,bounds:[px-half,py-half,px+half,py+half]};
  }
  function spirit(c,p,x,y,width){
    const {kind,left}=p.spirit;
    const halo=c.createRadialGradient(x,y,width*.18,x,y,width*.7);
    halo.addColorStop(0,kind==='keeper'?'#ffeb92':'#fffef6');
    halo.addColorStop(.65,spiritGlow[kind]);
    halo.addColorStop(1,'#ffffff00');
    c.fillStyle=halo;c.fillRect(x-width*.7,y-width*.7,width*1.4,width*1.4);
    image(c,kind,x,y+width*.5,width);
    label(c,String(left),x+.34*width,y+.32*width,clamp(width*.4,12,18),'white',colors[p.id],kind==='keeper'?'#ffd05b':'#fff6da');
  }
  function jailBars(c,p,x,base,s){
    const w=s*.80,h=s*.42;
    c.fillStyle='#25354b55';c.fillRect(x-w/2,base-h,w,h);
    c.strokeStyle='#29334b';c.lineWidth=Math.max(2,s*.043);
    c.strokeRect(x-w/2,base-h,w,h);
    for(let i=-1;i<=1;i++){
      c.fillStyle='#52617a';c.fillRect(x+w*i/4-s*.02,base-h,s*.06,h);
      c.fillStyle='#aab8cf';c.fillRect(x+w*i/4-s*.02,base-h,s*.024,h);
    }
    label(c,String(p.jail),x,base,clamp(s*.31,11,16),'white',colors[p.id],'#fff6da');
  }
  class MapView{
    constructor(el,onTile){
      this.el=el; this.onTile=onTile;
      this.zoom=1;this.focus={x:0,y:0};
      this.pattern=el.getContext('2d').createPattern(grass(),'repeat');
      this.dots=new Map();
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.motion.addEventListener?.('change',()=>this.draw());
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.draw();});
      this.bind();
      this.observer=new ResizeObserver(()=>this.draw());
      this.observer.observe(el);
    }
    changeZoom(v){this.zoom=clamp(v,.67,1.55);this.draw();}
    bind(){
      const el=this.el,pts=this.dots;
      const dist=()=>{
        const [a,b]=pts.values();
        return Math.hypot(a.x-b.x,a.y-b.y);
      };
      el.onpointerdown=e=>{
        el.setPointerCapture(e.pointerId);
        pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        this.moved=pts.size>1;this.drag=0;
      };
      el.onpointermove=e=>{
        const p=pts.get(e.pointerId); if(!p)return;
        const prev=pts.size===2?dist():0;
        const dx=e.clientX-p.x,dy=e.clientY-p.y;
        p.x=e.clientX;p.y=e.clientY;
        this.drag+=Math.abs(dx)+Math.abs(dy);
        if(this.drag>6)this.moved=true;
        if(prev>0)this.changeZoom(this.zoom*dist()/prev);
        else if(pts.size===1&&this.moved){
          this.focus={x:clamp(this.focus.x-dx/this.u,-3,23),y:clamp(this.focus.y-2*dy/this.u,-13,14)};
          this.draw();
        }
      };
      el.onpointercancel=e=>pts.delete(e.pointerId);
      el.onpointerup=e=>{
        if(!pts.delete(e.pointerId)||this.moved)return;
        const rect=el.getBoundingClientRect();
        const x=e.clientX-rect.left,y=e.clientY-rect.top;
        const target=this.hits.find(t=>t.bounds?
          x>=t.bounds[0]&&y>=t.bounds[1]&&x<=t.bounds[2]&&y<=t.bounds[3]:
          Math.abs(x-t.x)+Math.abs(y-t.y)*2<this.u*1.02);
        if(target)this.onTile(target.i);
      };
      el.addEventListener('wheel',e=>{
        e.preventDefault();this.changeZoom(this.zoom*(e.deltaY>0?.91:1.1));
      },{passive:false});
    }
    follow(point){
      this.focus={x:point.x,y:point.y}; this.draw();
    }
    draw(){
      const g=this.game;if(!g)return;
      const {c,w,h}=surface(this.el);if(w<1||h<1)return;
      const u=this.u=clamp(Math.min(w/13.65,h/8.25),h<300?35:40,116)*this.zoom;
      const X=x=>w*.5+(x-this.focus.x)*u, Y=y=>h*.605+(y-this.focus.y)*u/2;
      this.hits=[];
      if(egypt&&!this.sandPattern)this.sandPattern=c.createPattern(sand(),'repeat');
      c.fillStyle=egypt?this.sandPattern:this.pattern;c.fillRect(0,0,w,h);
      if(egypt){
        nile(c,X,Y,u);
        if(g.snow>0){
          c.fillStyle='#c2672b72';c.fillRect(0,0,w,h);
          for(let i=0;i<130;i++){
            c.fillStyle=i%3?'#ffe39c9a':'#9b4a2f55';
            c.fillRect(i*87.2%w,i*i*27.7%h,9+i%37,1+i%3);
          }
        }
      }else if(g.snow>0){
        c.fillStyle='#e6f9ffb0';c.fillRect(0,0,w,h);
        for(let i=0;i<165;i++){
          c.fillStyle=i%3?'#fff':'#e6f9ff';
          c.fillRect((i*83.2)%w,(i*i*37.3)%h,2+i%2,2+i%2);
        }
      }
      if(!egypt){gardens(c,X,Y,u);river(c,w,Y,X,u);}
      const visible=(x,y)=>x>-2*u&&x<w+2*u&&y>-u&&y<h+3*u;
      // Keep the glow behind every facade. The landlord's spirit determines
      // the current effect, regardless of whose turn it is.
      const effects=new Map();
      if(!this.owners)for(const lot of lots){
        const e=g.estate[lot.i],x=X(lot.x),y=Y(lot.y);
        if(!e.level||!visible(x,y))continue;
        const kind=g.players[e.owner].spirit?.kind;
        if(!facadeAura[kind])continue;
        const s=buildings[e.level][1]*u;
        effects.set(lot.i,kind);
        image(c,'aura'+kind,x,y+s*.31,s*1.18);
      }
      for(const t of board){
        const x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        pathTile(c,t,x,y,u,g.estate[t.i].owner,g.road?.get(t.i),g.blocks?.get(t.i),g.backwards);
        if(t.kind==='jail'){
          const gate=x+1.68*u;
          diamond(c,gate,y+u*.15,u,'#8796ae','#576378',2);
          image(c,'jail',gate,y+u*.28,u*2.03);
          this.hits.unshift({i:t.i,bounds:[gate-.85*u,y-1.61*u,gate+.85*u,y+.4*u]});
        }
        this.hits.push({i:t.i,x,y});
      }
      const objects=(egypt?nileDecor:decor).slice(),plates=[];
      for(const a of lots){
        const x=X(a.x),y=Y(a.y);
        if(!visible(x,y))continue;
        const {owner,level}=g.estate[a.i];
        this.hits.push({i:a.i,x,y});
        frontage(c,a,x,y,u,owner);
        if(owner>=0){
          const [sprite,size]=buildings[level];
          objects.push([sprite,a.x,a.y,size,a.i]);
        }else{
          c.setLineDash([5,3]);
          diamond(c,x,y,.93*u,'#f6f6a134','#ffffdf',1.6);c.setLineDash([]);
          image(c,'home',x,y,.38*u);
          label(c,euro(board[a.i].price),x,y+.125*u,clamp(u*.198,egypt?clamp(u*.32,9,12):12,22),'#46382e','#fff7db','#806347');
        }
      }
      for(const [key,a,b,size,i] of objects.sort((a,b)=>a[2]-b[2])){
        const x=X(a),y=Y(b),s=u*size;
        if(!visible(x,y))continue;
        const lowerSite=egypt&&i!==undefined&&g.estate[i].landmark&&b>0;
        const base=y+s*(key.startsWith('tree')?.12:lowerSite?.32:.25);
        if(i===undefined){
          if(key==='tree'){
            c.beginPath();c.ellipse(x,y+.025*u,.33*s,.09*s,0,0,2*Math.PI);
            c.fillStyle='#435b324d';c.fill();
          }
          image(c,key,x,base,s);continue;
        }
        const e=g.estate[i],color=colors[e.owner];
        const ground=Math.min(u*.92,Math.max(s*.5,u*.80));
        diamond(c,x,y,ground,washes[e.owner],color,3);
        if(e.landmark)diamond(c,x,y,ground*.92,null,'#ffe36c',2.5);
        if(e.level){
          const sprite=egypt&&e.landmark?'landmark'+board[i].district:key+(effects.get(i)??Math.floor(i/4)%6);
          image(c,sprite,x,base,s);
          if(!this.owners)this.hits.unshift({i,bounds:[x-s*.4,base-s*.88,x+s*.4,y]});
        }
        const pole=e.level?x-s*.32:x-u*.17;
        const height=e.level?s*.45:u*.47;
        c.fillStyle='#5b4434';c.fillRect(pole-1,y-height,2,height);
        poly(c,[[pole,y-height],[pole+s*.29,y-height+s*.10],[pole,y-height+s*.17]],color,'white',1.2);
        plates.push({i,x,y,owner:e.owner});
      }
      if(this.owners){
        c.fillStyle='rgba(21,35,53,.53)';
        c.fillRect(0,0,w,h);
        for(const {i,x,y,owner} of plates){
          const t=board[i];
          pathTile(c,t,X(t.x),Y(t.y),u,owner,null);
          diamond(c,x,y,u*.98,washes[owner],colors[owner],3);
        }
      }
      const group=new Map();
      for(const p of g.players.filter(p=>!p.out&&!this.owners)){
        const pos=p.id===g.turn&&this.moving?this.moving:board[p.pos];
        if(!group.has(pos))group.set(pos,[]);
        group.get(pos).push(p);
      }
      // Keep the landlord and rent readable even when a visitor stands on the lot.
      for(const {i,x,y,owner} of plates){
        const e=g.estate[i],amount=euro(g.rent(i));
        if(e.landmark&&!this.owners){
          // On the near bank, put the crown on the outside of the roof.
          // Stacking it straight up would cover the next road space.
          const lower=egypt&&board[i].y>0;
          const cx=lower?x+Math.sign(board[i].x-10)*.45*u:x;
          const width=clamp(u*(lower?.61:.70),18,62),top=y-(lower?1.25:egypt?1.49:1.18)*u;
          crown(c,cx,top,width);
          this.hits.unshift({i,bounds:[cx-width*.5,top-width*.38,cx+width*.5,top+width*.36]});
        }
        const grade=e.landmark?(u>=65?' ★ ':'★'):u>=65&&e.level?' L'+e.level+' ':' ';
        // The extra E£ character makes adjacent diagonal signs touch on
        // phones. Show the owner initial and the exact rent in compact mode.
        const compact=egypt&&u<50;
        const txt=compact?badge(owner)[0]+grade+g.rent(i):badge(owner)+grade+amount;
        const size=clamp(u*.21,Math.min(12,u*.30),19);
        const visitor=[...group.keys()].some(p=>Math.abs(X(p.x)-x)<(u<60?1.18:.85)*u&&
          Y(p.y)>y+.1*u&&Y(p.y)<y+1.74*u);
        // Lift a sign up to the roof when a pawn is immediately in front.
        // Stagger neighbouring signs a little on narrow screens.
        const row=board[i].y;
        const stagger=Math.sign(row)*([3,6].includes(Math.abs(row))?-.06:.06);
        const above=egypt&&e.landmark?2.04:effects.has(i)?buildings[e.level][1]*.75+(e.landmark?.35:.20):.79;
        const cy=y+(this.owners?0:visitor?-above*u:u*.23)+(u<54&&!compact?u*stagger:0);
        label(c,txt,x,cy,size,e.landmark?'#fff6bf':'white',colors[owner],owner===0||e.landmark?'#ffe364':'white',owner);
        const half=c.measureText(txt).width*.5+size*.41;
        this.hits.unshift({i,bounds:[x-half,cy-size*.68,x+half,cy+size*.68]});
      }
      const pins=mapPins(g);
      for(const t of decks){
        const x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        const dir=t.y<0?1:-1,occupied=group.has(t);
        // Check both sides of the start / jail corner, including the reverse route.
        const size=clamp(u*.27,12,21);
        const markers=pins.map(([i])=>pinLayout(board[i],X(board[i].x),Y(board[i].y),u));
        const offsets=[[dir<0&&occupied?1.6:.8,1.02],[1.7,1.02],[2.7,1.02],[2.1,1.2],[2.65,.82],[3.65,1.02],
          [2.7,1.6],[3.65,1.6],[1.6,2.15],[3.8,2.2]];
        const [dx,dy]=offsets.find(([a,b])=>markers.every(({px,py,size:r})=>
          Math.abs(x+dir*a*u-px)>size*4.1+r*.5+2||Math.abs(y+dir*b*u-py)>size*.81+r*.5+u*.05+2
        ))||offsets.at(-1);
        const cx=x+dir*dx*u,cy=y+dir*dy*u;
        c.beginPath();c.moveTo(x+dir*u*.32,y+dir*u*.29);c.lineTo(cx,cy);
        c.strokeStyle=t.kind==='chance'?'#844311':'#4c2871';c.lineWidth=3;c.stroke();
        this.hits.unshift(deckSign(c,t,cx,cy,size,true));
      }
      const animate=!this.motion.matches&&!document.hidden&&g.phase!=='over';
      let hasSpirit=false;
      for(const [pos,ps] of group){
        // Line up behind the active pawn on the open side of Start.
        const lineup=pos.i===0&&ps.length>1;
        if(lineup){
          ps.sort((a,b)=>Number(b.id===g.turn)-Number(a.id===g.turn));
          const x=X(0),y=Y(0),left=x-(ps.length-1)*u*.84;
          c.beginPath();c.roundRect(left-.46*u,y-.20*u,x-left+.60*u,.54*u,.22*u);
          c.fillStyle='#ffecb9';c.fill();c.strokeStyle='#c6903a';c.lineWidth=2;c.stroke();
          label(c,document.documentElement.lang==='en'?'START':'起點',(x+left)/2,y+.48*u,
            clamp(u*.31,12,21),'#fff9d9','#905025','#ffe6a2');
        }
        ps.forEach((p,j)=>{
          const active=p.id===g.turn,rad=lineup?.92:ps.length>1?.71:1;
          const x=X(pos.x)+(lineup?-j*.84:(j-(ps.length-1)/2)*.39)*u;
          const y=Y(pos.y)+(lineup?.10*u:ps.length>1?j%2*.23*u:0);
          if(!visible(x,y))return;
          const s=u*(active?1.25:.98)*rad;
          if(active&&ps.length===1){
            diamond(c,x,y,u*.94,'#ffcb495c','#ffab14',3);
          }
          c.beginPath();c.ellipse(x,y+.035*u,s*.36,s*.11,0,0,2*Math.PI);
          c.fillStyle='#50301a42';c.fill();
          const base=y+.075*u-(active?this.bounce||0:0);
          image(c,'pawn'+p.id,x,base,s);
          if(active&&this.escorting){
            image(c,'police',x+.63*s,base+.12*s,s*.89);
          }else if(p.jail){
            jailBars(c,p,x,base,s);
          }
          if(active){
            const top=base-s-.12*u;
            poly(c,[[x-.15*u,top],[x+.15*u,top],[x,top+.21*u]],'#ffc700','#864711',1.5);
          }
          if(p.spirit?.left&&x>0&&x<w&&y>0&&y<h+u){
            const side=ps.length>1? (j%2?1:-1) : (x>w-1.5*u?-1:1);
            const stack=ps.length>1 ? (j<2?-.68:.02)*u : 0;
            const size=clamp(u*(ps.length>1?.61:.91),25,91);
            const wave=animate?Math.sin(performance.now()*.003+p.id)*size*.08:0;
            const cx=clamp(x+side*s*.68,size*.60,w-size*.60);
            spirit(c,p,cx,Math.max(.6*size,base-s*.92+stack+wave),size);
            hasSpirit=true;
          }
        });
      }
      for(const [i,kind] of pins){
        const t=board[i],x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        const wave=animate?Math.sin(performance.now()*.003+i)*u*.047:0;
        this.hits.unshift(drawPin(c,t,kind,x,y,u,wave));
        hasSpirit=true;
      }
      // Idle animation only for visible companions. Movement already redraws each frame.
      if(hasSpirit&&animate&&!this.moving&&!this.timer){
        this.timer=setTimeout(()=>{
          this.timer=0;
          if(this.el.isConnected&&!document.hidden)this.draw();
        },100);
      }
    }
  }
  window.ParisMap={prepare,MapView,mini};
})();
