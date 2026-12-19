/* The board is drawn from game state. Positions are in half-tile units. */
(() => {
  'use strict';
  const {board,colors,euro} = Paris;
  const sprites={};
  function prepare(){
    const art={};
    for(const type of ['tree','cafe','house','hotel','tower']){
      for(let n=0;n<(type==='tower'?1:6);n++)art[type+n]=scenery(type,n);
    }
    for(let i=0;i<4;i++)art['pawn'+i]=mascot(i);
    for(const key of ['train','bag','bank','stocks','gift','home','coin'])art[key]=icon(key);
    return Promise.all(Object.entries(art).map(([key,svg])=>new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        const c=document.createElement('canvas');
        c.width=320;c.height=key==='tower0'?440:320;
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        sprites[key]=c;
        resolve();
      };
      img.onerror=reject;
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="320" height="'+(key==='tower0'?440:320)+'" '));
    })));
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const occupied=new Set(board.map(t=>t.x+','+t.y));
  const lots={};
  for(const t of board.filter(t=>t.kind==='plot')){
    const dir=t.i%4===1?-1:1;
    const xy=({69:[-1,1],71:[-1,1],1:[1,1],3:[1,1]})[t.i] || [[dir,-1],[-dir,-1],[dir,1],[-dir,1],[0,-2],[2,0],[-2,0],[0,2]]
      .find(([a,b])=>!occupied.has([t.x+a,t.y+b].join(',')));
    const x=t.x+xy[0],y=t.y+xy[1];
    occupied.add(x+','+y);
    lots[t.i]={x,y,i:t.i};
  }
  const decor=[
    ['tower0',-1.65,-4.65,2.14],['cafe0',-4.46,3.25,2.65],['house1',4.6,2.18,2.17],
    ['hotel0',1.17,-4.18,1.92],['tree1',-5.52,-1.1,1.02],['tree0',-4.81,-.4,.84],
    ['tree0',2.55,3.2,1.2],['tree1',1.9,3.6,.88],
    ['tree1',-2.4,4.65,.85],['tree0',-2.98,5.21,1.05]
  ];
  let seed=378;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const near=(x,y,a,b)=>Math.hypot(x-a,(y-b)*.6);
  for(let k=0;k<700;k++){
    const x=rand()*48-19,y=rand()*34-5.6;
    if((Math.abs(x)<5.8&&y<5.5)||decor.some(([,a,b,w])=>near(x,y,a,b)<.88+w/2))continue;
    const building=rand()<.33;
    const exclusion=building?2.22:1.5;
    if([...board,...Object.values(lots)].some(t=>near(x,y,t.x,t.y)<exclusion)) continue;
    const type=building?['house','cafe','hotel'][k%3]:'tree';
    decor.push([type+(building?k%6:k%3),x,y,building?1.85+rand()*.42:.67+rand()*.60]);
  }
  const tileStyles={
    start:['#ffdf82','★'],chance:['#40b8b5','?'],fate:['#9b8bce','!'],
    station:['#70a5e8','train'],gift:['#fa8c88','gift'],clinic:['#f48875','✚'],
    auction:['#f6b966','home'],exchange:['#a3c4da','stocks'],shop:['#c69d74','bag'],
    bank:['#9dcedb','bank'],festival:['#e18faf','♫'],jail:['#7888a3','!']
  };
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
  function image(c,key,x,y,w){
    const s=sprites[key]; if(s)c.drawImage(s,x-w/2,y-w*s.height/s.width,w,w*s.height/s.width);
  }
  function label(c,txt,x,y,size,fg,bg,edge){
    c.font='bold '+size+'px Georgia, serif';
    c.textBaseline='middle';c.textAlign='center';
    const w=c.measureText(txt).width+size*.82;
    c.beginPath();c.roundRect(x-w/2,y-size*.68,w,size*1.36,4);
    c.fillStyle=bg;c.fill();
    c.strokeStyle=edge;c.lineWidth=1.4;c.stroke();
    c.fillStyle=fg;c.fillText(txt,x,y+1);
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
    const cell=Math.min((w-25)/32,(h-21)/18);
    const x=t=>w/2+(t.x-5)*cell,y=t=>h/2+(t.y-6)*cell*.65;
    c.fillStyle='#b5d69a';c.fillRect(0,0,w,h);
    c.fillStyle='#84c7df'; c.fillRect(0,0,w,Math.max(3,y({y:-7.5})));
    c.lineJoin='round';c.beginPath();
    board.forEach(t=>c.lineTo(x(t),y(t)));c.closePath();
    c.strokeStyle='#817350';c.lineWidth=cell*1.24+1;c.stroke();
    c.strokeStyle='#fff6d8';c.lineWidth=cell*1.18;c.stroke();
    for(const t of board){
      const owner=g.estate[t.i].owner;
      const bg=colors[owner]||(tileStyles[t.kind]||['#ffefd1'])[0];
      diamond(c,x(t),y(t),cell*.95,bg,'#967957',.6);
      if(big&&cell>12){
        c.fillStyle=owner<0?'#2f3552':'white'; c.font='bold 10px sans-serif';
        c.textAlign='center'; c.textBaseline='middle';c.fillText(t.i+1,x(t),y(t));
      }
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
  function river(c,w,Y,X,u){
    // The Seine runs behind the northern stretch of the board.
    const y=Y(-6.96);
    if(y<0)return;
    const north=y-2.15*u;
    const water=c.createLinearGradient(0,north,0,y);
    water.addColorStop(0,'#63afcf');water.addColorStop(.8,'#93d4e5');water.addColorStop(1,'#67a7c7');
    c.fillStyle=water;c.fillRect(0,north,w,2.15*u);
    c.fillStyle='#c4af92';c.fillRect(0,north-u*.12,w,u*.12);
    c.fillStyle='#ffe4c8';c.fillRect(0,north-u*.14,w,u*.05);
    if(north>0){
      for(let i=-12;i<14;i++){
        const x=X(2.68*i);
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
    c.save();c.translate(X(1.6),y-u*.36);c.scale(u/100,u/100);
    c.fillStyle='#f6ffff'; c.fillRect(-110,14,130,3);
    poly(c,[[-61,0],[72,0],[54,16],[-50,16]],'#fdf4df','#406780',2);
    c.fillStyle='#c14d34';c.fillRect(-53,9,111,4);
    c.fillStyle='#f6f1d7';c.fillRect(-39,-19,77,19);
    c.fillStyle='#375977';for(let n=-36;n<38;n+=12)c.fillRect(n,-15,9,11);
    c.fillStyle='#ee5650';c.fillRect(-43,-22,83,4);
    c.restore();
  }
  function pathTile(c,t,x,y,u,owner){
    const [bg,mark]=tileStyles[t.kind]||['#ffefd9',''];
    const edge=colors[owner]||'#af9470';
    diamond(c,x,y+u*.082,u,'#b59675','#917959');
    diamond(c,x,y,u,bg,edge,owner>=0?3:1.2);
    diamond(c,x,y,u*.93,null,'#ffffffac',1.8);
    if(mark.length>1)image(c,mark,x,y+u*.29,u*.61);
    else if(mark){
      c.font='900 '+(u*.72)+'px Georgia,serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#28465888';
      c.fillText(mark,x+1,y+u*.054);
      c.fillStyle=t.kind==='start'?'#bc6c18':'white';c.fillText(mark,x,y);
    }else{
      const b=board[(t.i+1)%72];
      c.save();c.translate(x,y);c.scale(u*(b.x-t.x),u*(b.y-t.y)*.5);
      poly(c,[[.14,-.18],[.44,.44],[-.18,.14],[.1,.1]],colors[owner]||'#c5a988');
      c.restore();
    }
  }
  class MapView{
    constructor(el,onTile){
      this.el=el; this.onTile=onTile;
      this.zoom=1;this.focus={x:0,y:0};
      this.pattern=el.getContext('2d').createPattern(grass(),'repeat');
      this.dots=new Map();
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
          this.focus={x:clamp(this.focus.x-dx/this.u,-10,20),y:clamp(this.focus.y-2*dy/this.u,-6,18)};
          this.draw();
        }
      };
      el.onpointercancel=e=>pts.delete(e.pointerId);
      el.onpointerup=e=>{
        if(!pts.delete(e.pointerId)||this.moved)return;
        const rect=el.getBoundingClientRect();
        const x=e.clientX-rect.left,y=e.clientY-rect.top;
        const target=this.hits.find(t=>Math.abs(x-t.x)+Math.abs(y-t.y)*1.6<this.u*1.02);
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
      c.fillStyle=this.pattern;c.fillRect(0,0,w,h);
      river(c,w,Y,X,u);
      const visible=(x,y)=>x>-2*u&&x<w+2*u&&y>-u&&y<h+3*u;
      for(const t of board){
        const x=X(t.x),y=Y(t.y);
        if(!visible(x,y))continue;
        pathTile(c,t,x,y,u,g.estate[t.i].owner);
        this.hits.push({i:t.i,x,y});
      }
      const objects=decor.slice();
      for(const a of Object.values(lots)){
        const x=X(a.x),y=Y(a.y);
        if(!visible(x,y))continue;
        const {owner,level}=g.estate[a.i];
        this.hits.push({i:a.i,x,y});
        if(level){
          objects.push([['','cafe','house','hotel'][level],a.x,a.y,1.6+level*.12,a.i]);
        }else{
          c.setLineDash([5,3]);
          diamond(c,x,y,.93*u,'#f6f6a134','#ffffdf',1.6);c.setLineDash([]);
          image(c,'home',x,y,.38*u);
          label(c,euro(board[a.i].price),x,y+.125*u,clamp(u*.198,12,22),'#46382e','#fff7db','#806347');
        }
      }
      for(const [key,a,b,size,i] of objects.sort((a,b)=>a[2]-b[2])){
        const x=X(a),y=Y(b),s=u*size;
        if(!visible(x,y))continue;
        const base=y+s*(key.startsWith('tree')?.12:.25);
        if(i===undefined){image(c,key,x,base,s);continue;}
        const e=g.estate[i],color=colors[e.owner];
        diamond(c,x,y+2,s*.49,color);
        image(c,key+(Math.floor(i/4)%6),x,base,s);
        const pole=x-s*.36;
        c.fillStyle='#5b4434';c.fillRect(pole-1,y-.46*s,2,s*.50);
        poly(c,[[pole,y-.46*s],[pole-.22*s,y-.385*s],[pole,y-.31*s]],color,'white',1.1);
        label(c,'Lv.'+e.level,x,y+u*.3,clamp(u*.175,12,21),'white',color,'#fffce8');
      }
      const group=new Map();
      for(const p of g.players.filter(p=>!p.out)){
        const pos=p.id===g.turn&&this.moving?this.moving:board[p.pos];
        if(!group.has(pos))group.set(pos,[]);
        group.get(pos).push(p);
      }
      for(const [pos,ps] of group){
        ps.forEach((p,j)=>{
          const active=p.id===g.turn,rad=ps.length>1?.71:1;
          const x=X(pos.x)+(j-(ps.length-1)/2)*u*.39;
          const y=Y(pos.y)+(ps.length>1?j%2*.23*u:0);
          if(!visible(x,y))return;
          const s=u*(active?1.25:.98)*rad;
          if(active&&ps.length===1){
            diamond(c,x,y,u*.94,'#ffcb495c','#ffab14',3);
          }
          c.beginPath();c.ellipse(x,y+.035*u,s*.36,s*.11,0,0,2*Math.PI);
          c.fillStyle='#50301a42';c.fill();
          const base=y+.075*u-(active?this.bounce||0:0);
          image(c,'pawn'+p.id,x,base,s);
          if(active){
            const top=base-s-.12*u;
            poly(c,[[x-.15*u,top],[x+.15*u,top],[x,top+.21*u]],'#ffc700','#864711',1.5);
          }
        });
      }
    }
  }
  window.ParisMap={prepare,MapView,mini};
})();
