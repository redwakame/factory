/* The board is drawn from game state. Positions are in half-tile units. */
(() => {
  'use strict';
  let {board,colors,euro,labels,ownerTags}=window.Paris;
  let egypt=false,japan=false,hasLandmarks=false,revision=0,sprites={};
  let stations=[],shortcuts=[],stops=[],routeWidth=20,top=-10,bottom=10;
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
      for(const k of ['police','bag','home','jail','chance','fate',...Object.keys(pinEdge),...Object.keys(tokenEdges)])art[k]=icon(k);
    }else{
      const draw=key==='japan'?window.japanScenery:key==='egypt'?window.egyptScenery:window.scenery;
      // Outfits belong to the selected chapter, never to the shared cache.
      for(let i=0;i<4;i++)art['pawn'+i]=mascot(i,false,'',key);
      for(const type of ['tree','cottage','house','hotel']){
        for(let n=0;n<(type==='tree'?3:6);n++)art[type+n]=draw(type,n);
      }
      for(const kind of Object.keys(facadeAura)){
        for(const type of ['cottage','house','hotel'])art[type+kind]=draw(type,kind);
      }
      if(key==='egypt'||key==='japan'){
        const monuments=key==='japan'?['fuji','torii','bridge','lantern','pagoda']:['pyramids','obelisk','temple','sphinx'];
        for(const k of monuments)art[k]=draw(k);
        for(let d=0;d<4;d++)art['landmark'+d]=draw('landmark',d);
      }else{
        art.tower0=draw('tower');
        art.tree=icon('tree');
      }
    }
    await Promise.all(Object.entries(art).map(([key,svg])=>new Promise((resolve,reject)=>{
      const img=new Image();
      // Wide landscape sprites need twice the resolution of individual lots.
      const width=key==='pyramids'||key==='fuji'?640:320,height=key==='tower0'?440:width;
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
    japan=chapter==='japan';
    const rules=japan?window.Japan:egypt?window.Egypt:window.Paris;
    hasLandmarks=!!rules.landmarks;
    ({board,colors,euro,labels,ownerTags}=rules);
    stations=rules.stations;
    shortcuts=rules.shortcuts;
    stops=stations.concat(shortcuts.flat());
    routeWidth=board[20].x;
    top=Math.min(...board.map(t=>t.y));
    bottom=Math.max(...board.map(t=>t.y));
    lots=hasLandmarks?outerLots():parisLots;
    decks=board.filter(isDeck);
    sprites=Object.assign({},...bundles);
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  // Set lots back along the outside normal. The lower two streets need
  // additional clearance so even the tallest roof doesn't hide a road sign.
  const parisLots=board.filter(t=>t.kind==='plot').map(t=>{
    const back=t.y<0, offset=t.i===1?1.78:back?1.30:1.90;
    return {x:t.x+(t.x<10?-offset:offset),y:t.y+(back?-offset:offset),i:t.i};
  });
  let lots=parisLots;
  function outerLots(){
    // Offset away from each street. The southern lots need extra space
    // for a three-storey roof plus crown between the lot and the road.
    return board.filter(t=>t.kind==='plot').map(t=>{
      const side=japan?Math.sign(t.x-(t.x<routeWidth/2?board[5].x:board[15].x)):Math.sign(t.x-routeWidth/2);
      if(egypt&&Math.abs(t.i-30)===1)return {i:t.i,x:t.x-side*.31,y:board[28].y+4.09};
      return {i:t.i,x:t.x+side*.63,y:t.y+(t.y<0?-2.54:4.09)};
    });
  }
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
    if([...board,...parisLots].some(t=>near(x,y,t.x,t.y)<1.76)) continue;
    decor.push([k%6?'tree'+k%3:'tree',x,y,.62+rand()*.65]);
  }
  // Landmarks sit behind the playfield. The eastern gate always stays
  // clear for the jail. The two gardens follow the centres of the petals.
  const egyptDecor=[
    ['pyramids',-2.58,-3.91,3.33],['tree1',-4.35,-2.9,1.28],
    ['tree0',-2.45,3.3,1.67],['tree1',-1.65,3.8,1.08],
    ['pyramids',12.9,1.7,5.18],['sphinx',15.35,1.72,2.06],
    ['obelisk',5.75,1.87,2.41],['tree1',4.8,1.8,1.34],['tree2',6.6,2.1,1.39],
    ['tree2',9.85,1.5,1.82],['tree1',10.8,1.8,1.11],
    ['tree0',15.82,-2.58,1.48],['temple',17.85,-3.63,2.89],
    ['tree2',19.14,-2.76,1.24],['tree0',17.31,-2.9,1.46],
    ['sphinx',21.38,1.12,2.21],['tree2',22.43,1.41,1.29],
    ['obelisk',12.88,-16.92,2.63],['tree2',11,-16.7,1.57],['tree1',14.73,-16.57,1.52],
    ['temple',3,-10.48,2.89],['tree0',1.64,-10.4,1.34],['sphinx',23.43,-11,2.72],
    ['tree1',27.3,-5.44,1.72],['temple',29.12,7,3.08],['obelisk',30,1.43,2.66],
    ['temple',13,13.8,2.12],['tree2',12.27,14.36,1.17],['tree0',13.74,14.43,1.12],
    ['sphinx',2.62,13.34,2.4],['tree0',4,13.84,1.33],['tree1',23,14.07,1.94]
  ];
  const japanDecor=[
    ['fuji',-2.64,-3.88,3.40],['tree0',-4.01,-2.96,1.52],
    ['tree1',-1.33,-3.68,1.28],['tree0',.33,-6.54,1.12],
    ['torii',-2.94,4.98,2.28],['tree1',-4.53,4.73,1.81],['tree0',-1.58,5.62,1.40],
    ['lantern',-1.73,6.31,1.24],['lantern',-4.25,5.97,1.24],
    ['pagoda',13.8,-6.74,2.95],['tree0',12.6,-6.48,1.55],['tree1',14.6,-7.51,1.62],
    ['lantern',12.53,-8.38,1.24],['lantern',15.24,-6.51,1.26],
    ['torii',13.8,10.02,2.71],['tree1',12.53,9.7,1.5],['tree0',15.34,10.14,1.87],
    ['lantern',12.24,11.37,1.36],['lantern',15.25,11.37,1.36],
    ['tree0',11.91,.34,1.2],['tree1',15.7,.53,1.14],
    ['tree2',27.94,-8.47,1.75],['tree0',28.3,-7.02,1.63],
    ['tree1',28.4,6.77,1.42],['pagoda',29.9,7.11,2.8],
    ['tree0',30.83,7.38,1.68],['lantern',27.58,4.41,1.21]
  ];
  for(const x of [6.4,21.2]){
    japanDecor.push(['bridge',x,1.24,2.51],['pagoda',x-2.46,-.37,2.03],
      ['tree0',x-2.47,.65,1.28],['tree1',x+2.45,-.21,1.55],['tree2',x+1.79,-1.8,1.07],
      ['tree1',x-1.55,-2.1,1.19],['tree0',x+1.83,2.4,1.41],
      ['lantern',x+1.44,1.18,.8],['lantern',x-1.48,1.43,.87],
      ['tree0',x-3,-12.72,1.76],['tree1',x-1.73,-13.39,1.59],
      ['house2',x-.31,-13.12,1.68],['hotel4',x+1.31,-13.3,1.96],
      ['tree0',x+2.31,-12.87,1.63],['lantern',x+3.21,-11.89,1.44],
      ['tree2',x-2.92,15.31,1.61],['tree0',x-2.15,15.8,1.43],
      ['house1',x-.73,16.41,1.99],['house3',x+.86,16.52,1.81],
      ['tree0',x+2.24,15.28,1.57],['lantern',x+3.33,14.59,1.21]);
  }
  for(const list of [japanDecor,egyptDecor])list.sort((a,b)=>a[2]-b[2]);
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
    // Small phones may hide the mini-map entirely during a resize.
    if(w<=13||h<=11)return;
    const cell=Math.min((w-13)/(routeWidth+2),(h-11)/((bottom-top)*.64+1.2));
    const x=t=>w/2+(t.x-routeWidth*.5)*cell,y=t=>h/2+(t.y-(top+bottom)*.5)*cell*.64;
    c.fillStyle=japan?'#c4dfb4':egypt?'#f3c57b':'#b5d69a';c.fillRect(0,0,w,h);
    if(japan){
      for(const i of [5,15]){
        const cx=x(board[i]);
        c.beginPath();c.ellipse(cx,h/2,cell*3.4,cell*1.76,0,0,Math.PI*2);
        c.fillStyle='#77c6c9';c.fill();
        image(c,'bridge',cx,h/2+cell,cell*2.9);
      }
    }else if(!egypt){
      c.fillStyle='#84c7df';c.fillRect(0,0,w,Math.max(3,y({y:-11.5})));
    }
    c.lineJoin='round';
    if(egypt)image(c,'pyramids',w/2,y({y:1.82}),cell*5.66);
    c.beginPath();
    board.forEach(t=>c.lineTo(x(t),y(t)));c.closePath();
    c.strokeStyle='#817350';c.lineWidth=cell*1.24+1;c.stroke();
    c.strokeStyle='#fff6d8';c.lineWidth=cell*1.18;c.stroke();
    if(egypt)sandLanes(c,x,y,cell,true);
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
      if(big&&cell>12&&!(hasLandmarks&&decks.includes(t))){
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
      if(hasLandmarks){
        const size=clamp(cell*1.12,8,24);
        image(c,t.kind,x(t),y(t)+size*.5,size);
        continue;
      }
      const size=clamp(cell*1.65,9,28);
      const dx=t.x<routeWidth/2?1:-1,dy=t.y<0?1:-1;
      const cx=x(t)+dx*size*.8,cy=y(t)+dy*size*.35;
      if(big&&cell>=8&&!hasLandmarks){
        deckSign(c,t,w/2,h/2-dy*clamp(cell,10,17),clamp(cell*.90,10,15),true);
      }
      image(c,t.kind,cx,cy+size*.5,size);
    }
    const special=stops.map(i=>{
      const t=board[i],size=clamp(cell*1.75,big?14:10,25);
      const [a,b]=stopPoint(t,x(t),y(t),cell,true);
      routeSign(c,a,b,size);
      return {i,x:a,y:b};
    });
    const markers=[];
    for(const [i,kind] of mapPins(g)){
      const t=board[i],size=clamp(cell*2.35,big?18:10,34);
      const a=x(t),b=y(t),dx=Math.sign(t.x-routeWidth/2),dy=Math.sign(t.y);
      // Keep adjacent pins spread out, including those around a corner.
      let px,py;
      for(const [ox,oy] of [[.51,.68],[1.36,.55],[.1,1.6],[2.25,.75],[-.65,1.7],[-.65,-.85]]){
        px=clamp(a+dx*size*ox,size*.54,w-size*.54);
        py=clamp(b+dy*size*oy,size*.54,h-size*.54);
        if([...markers,...special].every(m=>Math.hypot(m.x-px,m.y-py)>size))break;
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
        const targets=board.map(t=>({i:t.i,x:x(t),y:y(t)}));
        const hit=[...markers,...special,...targets].sort((a,b)=>distance(a)-distance(b))[0];
        if(distance(hit)<=22)canvas.parentElement.querySelector('[data-go="tile-'+hit.i+'"]')?.click();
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
  // The chapter's terrain uses its own deterministic pattern, independent
  // of the shuffled game decks and the Paris and Egypt textures.
  function spring(){
    const el=document.createElement('canvas');el.width=el.height=320;
    const c=el.getContext('2d');
    let state=173;
    const r=()=>((state=Math.imul(state,16807)>>>0)/4294967296);
    c.fillStyle='#bedf9f';c.fillRect(0,0,320,320);
    for(let i=0;i<3500;i++){
      const x=r()*320,y=r()*320;
      c.fillStyle=i%2?'#84be7844':'#fff9bd57';
      c.fillRect(x,y,1+r()*3,1+r());
      if(i%25===0){
        c.beginPath();c.ellipse(x,y,1+r()*2,1.3,r()*3,0,2*Math.PI);
        c.fillStyle=i%3?'#fff5e5':'#f9a8ad';c.fill();
      }
      if(i%37===0){
        poly(c,[[x-3,y-3],[x,y-1],[x+3,y-4],[x+2,y],[x-1,y]],'#87ba72');
      }
    }
    return el;
  }
  function koiGarden(c,x,y,r,bridgeWidth){
    c.save();c.translate(x,y);c.scale(r/200,r/200);
    const oval=(a,b,w,h,fill,angle=0)=>{
      c.beginPath();c.ellipse(a,b,w,h,angle,0,Math.PI*2);
      c.fillStyle=fill;c.fill();
    };
    oval(0,1,210,89,'#87b678');
    oval(0,1,198,82,'#efe0bb');
    oval(0,1,189,75,'#387f7c');
    const water=c.createLinearGradient(0,-65,0,70);
    water.addColorStop(0,'#50acb7');water.addColorStop(1,'#99e1d7');
    oval(0,4,188,71,water);
    for(let n=0;n<42;n++){
      const t=n*.15,a=Math.sin(t)*192,b=Math.cos(t)*76;
      oval(a,b,11+n%5,6+n%4,'#80786e');
      oval(a,b-2,10+n%5,4+n%4,n%2?'#c8b7a5':'#b2b59d');
      oval(a-4,b-4,5,1.7,'#fff2dc');
      const q=(n*13)%34;
      if(q<16)oval(Math.sin(t)*q*10,Math.cos(t)*q*4,3+n%9,1.2,'#dbfbf3');
    }
    for(const [a,b,angle] of [[-101,20,-.4],[91,39,.2],[134,-11,.34]]){
      c.save();c.translate(a,b);c.rotate(angle);
      oval(0,2,17,6,'#388e8e');
      poly(c,[[-8,0],[-21,-6],[-19,3],[-21,6]],'#fffcde');
      oval(0,0,14,5,'#fffde6');
      oval(8,-.7,5,4,'#ed5b30');oval(-4,-.6,4,3,'#f7933f');
      c.restore();
    }
    for(const [a,b] of [[-148,-11],[-58,47],[51,-42],[143,13]]){
      oval(a,b,16,8,'#29896a');oval(a+16,b-5,10,5,'#66b35e');
      oval(a-2,b-2,11,5,'#f68ca3');
      for(let i=-1;i<=1;i++)oval(a+i*4,b-7,3,6,'#ffebf0',i*.8);
    }
    // Two narrow stone approaches reach the ends of the arched bridge.
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);c.translate(0,-8*sign);
      const start=191*bridgeWidth/r;
      poly(c,[[start/2-9,-5],[204,-16],[206,5],[start/2-9,15]],'#866c60');
      for(let i=0;i<8;i++){
        const x=start/2+(200-start/2)*i/8;
        poly(c,[[x-6,-7],[x+14,-9],[x+15,8],[x-6,10]],i%2?'#f2d3ad':'#f8dfc6','#aa7c69',1.8);
      }
      c.restore();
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
  // Directional references are taken from the route itself. In particular
  // the Japanese loop has two north and south bends on each street.
  function inward(t){
    const prev=board[(t.i+board.length-1)%board.length],next=board[(t.i+1)%board.length];
    const x=(prev.y-next.y)*.5,y=next.x-prev.x;
    const r=Math.hypot(x,y);
    return [x/r,y/r];
  }
  function trail(c,X,Y,u){
    c.save();c.lineJoin='round';c.lineCap='round';
    c.beginPath();
    for(const t of board)c.lineTo(X(t.x),Y(t.y));
    c.closePath();
    for(const [scale,color] of japan?
      [[.69,'#705654'],[.60,'#a27658'],[.43,'#ffe6b8'],[.35,'#735a5e'],[.27,'#efb793']]:
      [[.69,'#af6834'],[.60,'#ffecac'],[.49,'#dc9755'],[.42,'#f7c684']]){
      c.strokeStyle=color;c.lineWidth=u*scale;c.stroke();
    }
    if(japan){
      c.setLineDash([u*.045,u*.17]);
      c.lineWidth=u*.27;c.strokeStyle='#7e5448';c.stroke();
      c.setLineDash([]);
    }
    if(egypt)sandLanes(c,t=>X(t.x),t=>Y(t.y),u,false);
    c.restore();
  }
  const laneBend=2.36;
  function interpolate(a,b,t){
    const x=a.x+(b.x-a.x)*t;
    let y=a.y+(b.y-a.y)*t;
    if(shortcuts.some(([i,j])=>a.i===i&&b.i===j||a.i===j&&b.i===i)){
      // The board projects y at half scale. Convert the control point
      // displacement to board units, then apply the quadratic basis.
      y-=Math.sign(a.y)*laneBend*4*t*(1-t);
    }
    return {x,y};
  }
  function sandLanes(c,x,y,unit,tiny){
    c.save();c.lineCap='round';
    for(const [a,b] of shortcuts){
      const p=board[a],q=board[b];
      // Bend into unowned desert, away from the terrace lots.
      const cx=(x(p)+x(q))/2,cy=(y(p)+y(q))/2-Math.sign(p.y)*unit*laneBend;
      c.beginPath();c.moveTo(x(p),y(p));c.quadraticCurveTo(cx,cy,x(q),y(q));
      for(const [scale,color] of [[.57,'#895016'],[.48,'#fff5c6'],[.40,'#f8b323']]){
        c.strokeStyle=color;c.lineWidth=Math.max(1.5,scale*unit);c.stroke();
      }
      c.setLineDash([unit*.23,unit*.24]);
      c.lineWidth=Math.max(1.2,unit*.12);
      c.strokeStyle=tiny?'#974100':'#aa5b0c';c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }
  // The same vermilion tram and amber fork are used from the tiny radar
  // through to the zoomed-in board. Never replace the plot or its owner.
  function routeSign(c,x,y,size){
    c.save();c.translate(x,y);c.scale(size/40,size/40);
    c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.arc(0,0,18.9,0,Math.PI*2);
    c.fillStyle=japan?'#fffbed':'#ffe069';c.fill();
    c.lineWidth=2.6;c.strokeStyle=japan?'#871e30':'#803c0d';c.stroke();
    if(japan){
      c.fillStyle='#da2e35';c.beginPath();c.roundRect(-12,-12,24,23,5);c.fill();
      c.strokeStyle='#892135';c.lineWidth=1.5;c.stroke();
      c.fillStyle='#fff5dc';c.fillRect(-5,-11,10,2);c.fillRect(-10,-7,20,9);
      c.fillStyle='#306281';c.fillRect(-9,-6,8,7);c.fillRect(1,-6,8,7);
      c.fillStyle='#fff2a3';c.fillRect(-9,5,4,3);c.fillRect(5,5,4,3);
      c.strokeStyle='#492337';c.lineWidth=2.7;c.beginPath();
      c.moveTo(-8,14);c.lineTo(-5,10);c.lineTo(5,10);c.lineTo(8,14);
      c.moveTo(-8,-14);c.lineTo(8,-14);c.stroke();
    }else{
      c.beginPath();c.arc(0,0,15.75,0,2*Math.PI);
      c.strokeStyle='#fff7ba';c.lineWidth=2.3;c.stroke();
      c.strokeStyle='#75340c';c.lineWidth=4;c.beginPath();
      c.moveTo(0,12);c.lineTo(0,2);c.lineTo(-8,-6);
      c.moveTo(0,2);c.lineTo(8,-6);c.stroke();
      for(const side of [-1,1])poly(c,[[side*11,-9],[side*10,0],[side*2,-8]],'#75340c','#75340c',1.6);
    }
    c.restore();
  }
  // Place each fork on the quadratic curve itself. The mini-map has
  // a steeper projection and needs wider spacing for its route markers.
  function stopPoint(t,x,y,u,tiny=false){
    const dir=-Math.sign(t.y);
    if(japan)return [x,y+u*dir*(tiny?1.32:.87)];
    const pair=shortcuts.find(ends=>ends.includes(t.i));
    const to=board[pair.find(i=>i!==t.i)],v=tiny?.235:.18;
    return [x+(to.x-t.x)*u*v,
      y+((to.y-t.y)*(tiny?.64:.5)+dir*laneBend*2*(1-v))*v*u];
  }
  function pathTile(c,t,x,y,u,owner,token,blockOwner,backwards){
    const [bg,mark]=tileStyles[t.kind]||[japan?'#ffede5':egypt?'#fff4d5':'#ffefd9',''];
    const deck=t.kind==='chance'||t.kind==='fate';
    const edge=colors[owner]||(deck?(t.kind==='chance'?'#9a4909':'#592b8c'):japan?'#985765':egypt?'#9b5c33':'#af9470');
    diamond(c,x,y+u*.082,u,japan?'#c88878':egypt?'#b76332':'#b59675',japan?'#874759':egypt?'#78422c':'#917959');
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
      c.save();c.translate(x,y);
      c.rotate(Math.atan2((b.y-t.y)*.5,b.x-t.x));c.scale(u,u);
      poly(c,[[-.16,-.19],[.32,0],[-.16,.19],[-.06,0]],backwards?'#a12d24':japan?'#ac566b':egypt?'#287872':'#bc9a73');
      c.restore();
    }
  }
  function frontage(c,lot,x,y,u,owner){
    const t=board[lot.i],dx=t.x-lot.x,dy=t.y-lot.y;
    const mid=x+dx*u*.5,base=y+dy*u*.25;
    // A small matching doorstep marks the shared edge of the land and its tile.
    const step=(a,b)=>[mid+u*(dx*a+dy*b),base+u*.5*(dy*a-dx*b)];
    const span=Math.abs(dx)+Math.abs(dy);
    const length=.5-.76/span,width=.42/span;
    poly(c,[step(-length,-width),step(-length,width),step(length,width),step(length,-width)],
      colors[owner]||'#e7cb9e',owner<0?'#ac875c':'#fff6da',1.1);
  }

  // A pin points from the park to the tile. Keep the roadblock, owner
  // and house visible, including both sides of a sharp corner.
  function pinLayout(t,x,y,u){
    if(hasLandmarks){
      const [nx,ny]=inward(t);
      // The southern bend curves against the street normal. Move the pin
      // sideways there so it cannot cover the fork on the neighbouring lot.
      const nearFork=egypt&&(t.i===5||t.i===8);
      const shift=stops.includes(t.i)?2.32:nearFork?2.12:1.06;
      const dx=egypt&&t.i===28?.87:0;
      return {px:x+(nx*shift+dx)*u,py:y+ny*u*shift,size:clamp(u*.84,24,90)};
    }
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
          this.focus={x:clamp(this.focus.x-dx/this.u,-3,routeWidth+3),y:clamp(this.focus.y-2*dy/this.u,top-4,bottom+5)};
          this.draw();
        }
      };
      el.onpointercancel=e=>pts.delete(e.pointerId);
      el.onpointerup=e=>{
        if(!pts.delete(e.pointerId)||this.moved)return;
        const rect=el.getBoundingClientRect();
        const x=e.clientX-rect.left,y=e.clientY-rect.top;
        // On small screens the padded hit area of a nearby spirit can
        // reach across the road. Reserve the centre of each tile for it.
        const core=this.hits.find(t=>!t.bounds&&Math.abs(x-t.x)+Math.abs(y-t.y)*2<this.u*.4);
        const target=core||this.hits.find(t=>t.bounds?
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
      if(japan&&!this.springPattern)this.springPattern=c.createPattern(spring(),'repeat');
      c.fillStyle=japan?this.springPattern:egypt?this.sandPattern:this.pattern;c.fillRect(0,0,w,h);
      const visible=(x,y)=>x>-2*u&&x<w+2*u&&y>-u&&y<h+3*u;
      if(hasLandmarks){
        if(japan)for(const [a,b,r,s] of [[6.4,.5,2.62,2.51],[21.2,.5,2.62,2.51]]){
          const x=X(a),y=Y(b);
          if(x>-r*u*1.1&&x<w+r*u*1.1&&y>-2*u&&y<h+2*u)koiGarden(c,x,y,u*r,u*s);
        }
        // All scenery sits behind prices, road signs and purchasable sites.
        for(const [key,a,b,size] of (japan?japanDecor:egyptDecor)){
          const x=X(a),y=Y(b),s=u*size;
          if(visible(x,y))image(c,key,x,y+s*(key.startsWith('tree')?.12:.25),s);
        }
      }
      if(g.snow>0){
        if(japan){
          c.fillStyle='#ffced585';c.fillRect(0,0,w,h);
          for(let i=0;i<155;i++){
            c.beginPath();c.ellipse(i*97.3%w,i*i*23.9%h,4+i%4,2+i%2,-.83+i%3*.33,0,Math.PI*2);
            c.fillStyle=i%3?'#fff3f5':'#ef8296';c.fill();
          }
        }else if(egypt){
          c.fillStyle='#c2672b72';c.fillRect(0,0,w,h);
          for(let i=0;i<130;i++){
            c.fillStyle=i%3?'#ffe39c9a':'#9b4a2f55';
            c.fillRect(i*87.2%w,i*i*27.7%h,9+i%37,1+i%3);
          }
        }else{
          c.fillStyle='#e6f9ffb0';c.fillRect(0,0,w,h);
          for(let i=0;i<165;i++){
            c.fillStyle=i%3?'#fff':'#e6f9ff';
            c.fillRect((i*83.2)%w,(i*i*37.3)%h,2+i%2,2+i%2);
          }
        }
      }
      if(hasLandmarks)trail(c,X,Y,u);
      else{gardens(c,X,Y,u);river(c,w,Y,X,u);}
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
      const objects=hasLandmarks?[]:decor.slice(),plates=[];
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
          label(c,euro(board[a.i].price),x,y+.125*u,clamp(u*.198,hasLandmarks?clamp(u*.32,9,12):12,22),'#46382e','#fff7db','#806347');
        }
      }
      for(const [key,a,b,size,i] of objects.sort((a,b)=>a[2]-b[2])){
        const x=X(a),y=Y(b),s=u*size;
        if(!visible(x,y))continue;
        const lowerSite=hasLandmarks&&i!==undefined&&g.estate[i].landmark&&b>0;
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
          const sprite=hasLandmarks&&e.landmark?'landmark'+board[i].district:key+(effects.get(i)??Math.floor(i/4)%6);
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
          pathTile(c,t,X(t.x),Y(t.y),u,owner,null,null,g.backwards);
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
          // On the lower streets, put the crown on the outside of the roof.
          // Stacking it straight up would cover the next road space.
          const lower=hasLandmarks&&board[i].y>0;
          const cx=lower?x+Math.sign(board[i].x-routeWidth/2)*.36*u:x;
          const width=clamp(u*(lower?.61:.70),18,62),top=y-(lower?1.25:hasLandmarks?1.49:1.18)*u;
          crown(c,cx,top,width);
          this.hits.unshift({i,bounds:[cx-width*.5,top-width*.38,cx+width*.5,top+width*.36]});
        }
        const grade=e.landmark?(u>=65?' ★ ':'★'):u>=65&&e.level?' L'+e.level+' ':' ';
        // The extra E£ character makes adjacent diagonal signs touch on
        // phones. Show the owner initial and the exact rent in compact mode.
        const compact=hasLandmarks&&u<50;
        const txt=compact?badge(owner)[0]+grade+g.rent(i):badge(owner)+grade+amount;
        const size=clamp(u*.21,Math.min(12,u*.30),19);
        const visitor=[...group.keys()].some(p=>Math.abs(X(p.x)-x)<(u<60?1.18:.85)*u&&
          Y(p.y)>y+.1*u&&Y(p.y)<y+1.74*u);
        // Lift a sign up to the roof when a pawn is immediately in front.
        // Stagger neighbouring signs a little on narrow screens.
        const row=board[i].y;
        const stagger=Math.sign(row)*([3,6].includes(Math.abs(row))?-.06:.06);
        const above=hasLandmarks&&e.landmark?2.04:effects.has(i)?buildings[e.level][1]*.75+(e.landmark?.35:.20):.79;
        const cy=y+(this.owners?0:visitor?-above*u:u*.23)+(u<54&&!compact?u*stagger:0);
        label(c,txt,x,cy,size,e.landmark?'#fff6bf':'white',colors[owner],owner===0||e.landmark?'#ffe364':'white',owner);
        const half=c.measureText(txt).width*.5+size*.41;
        this.hits.unshift({i,bounds:[x-half,cy-size*.68,x+half,cy+size*.68]});
      }
      const pins=mapPins(g);
      const signs=[];
      for(const i of stops){
        const t=board[i],x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        const [px,py]=stopPoint(t,x,y,u),size=clamp(u*.79,20,68);
        c.beginPath();c.moveTo(x+(px-x)*.42,y+(py-y)*.42);c.lineTo(px,py);
        c.lineWidth=3;c.strokeStyle=japan?'#871e30':'#803c0d';c.stroke();
        routeSign(c,px,py,size);
        signs.push({px,py,size});
        const half=Math.max(11,size*.5);
        this.hits.unshift({i,bounds:[px-half,py-half,px+half,py+half]});
      }
      for(const t of decks){
        const x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        const dir=t.y<0?1:-1,occupied=group.has(t);
        // Check both sides of the start / jail corner, including the reverse route.
        const size=clamp(u*.27,12,21);
        const markers=pins.map(([i])=>pinLayout(board[i],X(board[i].x),Y(board[i].y),u));
        markers.push(...signs);
        const offsets=[[dir<0&&occupied?1.6:.8,1.02],[1.7,1.02],[2.7,1.02],[2.1,1.2],[2.65,.82],[3.65,1.02],
          [2.7,1.6],[3.65,1.6],[1.6,2.15],[3.8,2.2]];
        if(hasLandmarks){
          // The deck badges belong inside the loop, not across the next lot.
          const [nx,ny]=inward(t);
          offsets.unshift(...[1.32,1.8,2.3].map(d=>[dir*nx*d,dir*ny*d]));
        }
        const open=([a,b])=>markers.every(({px,py,size:r})=>
          Math.abs(x+dir*a*u-px)>size*4.1+r*.5+2||Math.abs(y+dir*b*u-py)>size*.81+r*.5+u*.05+2
        );
        let offset;
        if(hasLandmarks&&x>0&&x<w){
          // A companion can push the sign past the edge on narrow screens.
          // Try a second row before falling back to an off-screen label.
          c.font='bold '+size+'px system-ui, sans-serif';
          const title='#'+(t.i+1)+' '+labels[t.kind][document.documentElement.lang==='en'?1:0];
          const half=(c.measureText(title).width+size*2.8)/2+2;
          offset=[...offsets,[1.15,2.65],[2.15,2.65],[1.65,3.15]].find(([a,b])=>{
            const tx=x+dir*a*u,ty=y+dir*b*u;
            return tx>=half&&tx<=w-half&&ty>=size&&ty<=h-size&&open([a,b]);
          });
        }
        const [dx,dy]=offset||offsets.find(open)||offsets.at(-1);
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
  window.ParisMap={prepare,MapView,mini,interpolate};
})();
