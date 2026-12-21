// The landscape is a fixed painting. Draw the stream, carp and breathing foliage
// in its own coordinates, underneath every actor, interactable and nameplate.
(() => {
  'use strict';
  const world = document.getElementById('world');
  const canvas = document.createElement('canvas');
  canvas.width = 1672;
  canvas.height = 941;
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  world.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI} = Math;
  const tau = 2*PI;
  const fract = n => n-Math.floor(n);

  // Uniform distances along a closed Catmull–Rom curve. Use unprojected water
  // coordinates so a fish doesn't stretch or spin when it swims upstream.
  const tilt = .64;
  function waterway(points) {
    const route = [];
    let length = 0;
    function interpolate(a,b,c,d,t){
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)));
    }
    points.forEach((p,i)=>{
      const point = n=>points[(i+n+points.length)%points.length];
      for(let j=0;j<48;j++){
        const axis = k=>interpolate(point(-1)[k],p[k],point(1)[k],point(2)[k],j/48);
        const x = axis(0), y = axis(1)/tilt;
        const last = route[route.length-1];
        if(last) length += Math.hypot(x-last.x,y-last.y);
        route.push({x,y,length});
      }
    });
    const last = route[route.length-1];
    length += Math.hypot(last.x-route[0].x,last.y-route[0].y);
    route.push({...route[0],length});
    return fraction=>{
      const distance=fract(fraction)*length;
      let lo=0, hi=route.length-1;
      while(hi-lo>1){
        const mid=(hi+lo)>>1;
        if(route[mid].length<distance) lo=mid; else hi=mid;
      }
      const a=route[lo], b=route[hi];
      const f=(distance-a.length)/(b.length-a.length);
      return [a.x+f*(b.x-a.x),a.y+f*(b.y-a.y)];
    };
  }

  const channel = waterway([[283,748],[358,721],[472,739],[581,783],[752,814],
    [738,891],[658,887],[553,843],[367,857],[237,823]]);
  const shoal = waterway([[303,776],[389,751],[514,779],[589,810],[700,845],
    [650,857],[487,821],[360,825],[276,808]]);
  // The inner school swims the other way. Each colour has its own pattern.
  const koi = [
    [channel,.04, .038, .76,'#e74b1d'],
    [channel,.43, .038, 1.1,'#ec4a14'],
    [shoal,.25,-.044, .90,'#ed6525'],
    [shoal,.65,-.044, .78,'#f69018']
  ];

  function ring(x,y,r,strength){
    ctx.strokeStyle='rgba(204,255,251,'+strength+')';
    ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*.46,0,.2,2.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x,y,r*.84,r*.37,0,3.35,6.1);
    ctx.stroke();
  }
  function carp([path,offset,pace,size,orange],t,index){
    const beat=6.4*t+index*2.3+.45*sin(t*3);
    const progress=offset+pace*t+.012*sin(t*1.5+index);
    const [x,y]=path(progress),[x1,y1]=path(progress+.007*Math.sign(pace));
    const angle=Math.atan2(y1-y,x1-x);
    // Lateral wave travels down the spine. Fin rays lag the caudal peduncle.
    const bend=4.8*sin(beat-2),tail=10*sin(beat-2.85);
    ctx.save();
    ctx.globalAlpha=.89+.07*sin(1.4*t+index);
    ctx.scale(1,tilt);
    ctx.translate(x,y);
    ctx.rotate(angle+.08*sin(beat));
    ctx.scale(size,size);
    ctx.fillStyle='rgba(0,33,42,.25)';
    ctx.beginPath();
    ctx.ellipse(5+10*sin(angle),10*cos(angle),28,10,0,0,tau);
    ctx.fill();

    // Translucent paired pectoral fins and a two-lobed tail.
    for(const side of [-1,1]){
      ctx.save();
      ctx.scale(1,side);
      const spread=19+1.8*sin(beat-.6);
      ctx.beginPath();
      ctx.moveTo(10,6);
      ctx.quadraticCurveTo(7,spread,-5,spread);
      ctx.lineTo(1,9);
      ctx.closePath();
      ctx.moveTo(-21,side*bend+2);
      ctx.quadraticCurveTo(-31,side*bend+4,-43,side*tail+12);
      ctx.quadraticCurveTo(-41,side*tail+4,-35,side*tail);
      ctx.lineTo(-21,side*bend-1);
      ctx.fillStyle='rgba(255,239,208,.86)';
      ctx.fill();
      ctx.strokeStyle='#ebfff4a6';
      ctx.lineWidth=1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22,side*bend);
      ctx.quadraticCurveTo(-29,side*bend+3,-36,side*tail+6);
      ctx.strokeStyle=orange;
      ctx.lineWidth=2.3;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(29,0);
    ctx.bezierCurveTo(28,-10,12,-13,2,-10);
    ctx.quadraticCurveTo(-12,-7,-25,bend-2);
    ctx.lineTo(-25,bend+2);
    ctx.quadraticCurveTo(-12,7,2,10);
    ctx.bezierCurveTo(12,13,28,10,29,0);
    ctx.closePath();
    ctx.fillStyle='#fff3ca';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle=orange;
    for(const [x,y,rx,ry] of [[20,1,7+index,12],[7-index,-4,11,7],
      [-1,7-index,7,7],[-17,bend,8,7]]){
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,.2,0,tau);
      ctx.fill();
    }
    const sheen=ctx.createLinearGradient(0,-11,0,11);
    sheen.addColorStop(0,'#15485196');
    sheen.addColorStop(.43,'#ffecbc26');
    sheen.addColorStop(.85,'#23586148');
    sheen.addColorStop(1,'#176068c0');
    ctx.fillStyle=sheen;
    ctx.fillRect(-26,-12,56,24);
    ctx.strokeStyle='#fffcddba';
    ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(-10,bend*.6);
    ctx.quadraticCurveTo(0,-3,12,-2);
    ctx.stroke();
    for(const side of [-1,1]){
      ctx.fillStyle='#4d2c1d';
      ctx.beginPath();
      ctx.arc(22,side*5.3,1.55,0,tau);
      ctx.fill();
    }
    ctx.restore();
    const rise=fract(t*.51+index*.29);
    ring(x,y*tilt,11+rise*33,.62*(1-rise));
  }

  function river(t){
    for(let i=0;i<koi.length;i++) carp(koi[i],t,i);
    for(let i=0;i<54;i++){
      const x=265+fract(i*.618)*489+5*sin(t*.7+i);
      const surface=704+(x-265)*.235;
      const y=surface+fract(i*.294)*Math.min(121,851-surface);
      const light=.22+.2*sin(t*2.5+i*4);
      ctx.strokeStyle='rgba(224,255,242,'+light+')';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+6,y-2,x+15+5*cos(i),y+sin(t*1.3+i));
      ctx.stroke();
    }
    const wave=fract(.52*t);
    ring(564,756,6+35*wave,.65*(1-wave));
  }

  // A gust arrives at the base of each hanging branch first. The thinner
  // distal leaves follow with more freedom and a little phase lag.
  const gold=['#7f9232','#9dac39','#bac249','#c7d257','#ece874'];
  const green=['#475b22','#63812c','#7e9b2e','#95a333','#bcc252'];
  const moon=['#344d48','#497358','#7b9162','#aeb966','#d5d985'];
  const orchard=[
    [25,10,410,38,green],[24,195,373,52,green],[33,506,244,60,gold],
    [69,-16,305,40,gold],[109,-10,186,29,green],[171,-23,205,51,gold],
    [765,-32,150,7,green],[788,-12,70,2,gold],[816,-19,115,16,green],
    [868,-15,170,-16,green],[917,-29,104,5,gold],[963,-18,76,-4,green],
    [986,-21,89,19,gold]
  ];
  const moonGrove=[
    [1308,-22,129,-19,moon],[1349,-10,93,-10,moon],[1387,-19,121,-14,green],
    [1435,-27,103,-22,moon],[63,-15,188,87,moon]
  ];
  function willow([x,y,length,lean,palette],t,index){
    const phase=t*1.9+x*.006-index*.2;
    const n=Math.round(length/16);
    const scale=Math.min(1.12,.67+length*.0016);
    ctx.strokeStyle=palette[1];
    ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(x,y);
    const points=[];
    for(let j=1;j<=n;j++){
      const part=j/n;
      const gust=sin(phase-1.65*part)+.23*sin(2.23*phase-part)+.34*sin(.6*t);
      const px=x+lean*part+scale*part*part*25*gust+3*sin(part*5+index);
      const py=y+part*length-3*gust*gust*part;
      points.push([px,py,gust]);
      ctx.lineTo(px,py);
    }
    ctx.stroke();
    points.forEach(([px,py,gust],j)=>{
      for(const side of [-1,1]){
        const turn=phase*2-j*.17+side*.6;
        const size=scale*(1-.15*cos(index+side+j*.69));
        ctx.save();
        ctx.translate(px,py+side*3);
        ctx.rotate(side*(.30+.18*sin(j*2+index))-.24*gust+.11*sin(turn));
        ctx.scale(size*(1+.23*cos(turn)),size);
        // A narrow lanceolate blade with separate upper and lower planes.
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.quadraticCurveTo(-7,20,3,39);
        ctx.quadraticCurveTo(8,14,0,0);
        ctx.fillStyle=palette[1+(j+index+side)%3];
        ctx.strokeStyle=palette[0];
        ctx.lineWidth=.35;
        ctx.stroke();ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0,1);
        ctx.quadraticCurveTo(-2,16,3,38);
        ctx.quadraticCurveTo(8,14,0,1);
        ctx.fillStyle=palette[3+(side===1?1:0)];
        ctx.fill();
        ctx.restore();
      }
    });
  }

  function waterfall(t){
    // Short highlights accelerate over the lip and disappear into spray.
    ctx.save();
    ctx.lineCap='round';
    for(let i=0;i<46;i++){
      const u=fract(t*(.84+fract(i*.43)*.28)+i*.618);
      const x=i%3===0?863+14*sin(i):815+17*sin(i);
      const y=x<842?134:139;
      const px=x+14*(1-Math.exp(-u*4));
      const py=y+u*20+u*u*58;
      ctx.lineWidth=1.2+fract(i*.51);
      ctx.strokeStyle='rgba(213,251,255,'+(.4*sin(PI*u))+')';
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.lineTo(px+2.8*(1-u),py+2+u*9);
      ctx.stroke();
    }
    for(let i=0;i<25;i++){
      const u=fract(.8*t+i*.61), x=874+46*sin(i*5.7)+10*u;
      const y=220-u*(14+sin(i)*9);
      ctx.fillStyle='rgba(170,234,253,'+(.145*sin(PI*u))+')';
      ctx.beginPath();
      ctx.ellipse(x,y,4+u*9,2+u*6,0,0,tau);
      ctx.fill();
    }
    for(let i=0;i<18;i++){
      const x=921+fract(i*.618)*89+6*sin(t+i);
      const y=219+fract(i*.38)*21;
      ctx.strokeStyle='rgba(180,245,255,'+(.28+.24*sin(t*2+i))+')';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8,y+.6);ctx.stroke();
    }
    ctx.restore();
  }

  let map, request=0, elapsed=0, previous=0;
  const hidden=()=>document.hidden || document.getElementById('map').hidden ||
    !document.getElementById('battle').hidden || !document.getElementById('veil').hidden;
  function draw(){
    const town=map==='town';
    if(town){
      ctx.clearRect(0,0,320,941);ctx.clearRect(687,0,400,249);
      ctx.clearRect(320,611,522,330);
      river(elapsed);
    }else{
      ctx.clearRect(0,0,264,254);ctx.clearRect(1200,0,338,196);
      ctx.clearRect(755,103,300,180);
      waterfall(elapsed);
    }
    (town?orchard:moonGrove).forEach((branch,i)=>willow(branch,elapsed,i));
  }
  function animate(now){
    request=0;
    if(hidden() || motion.matches) return;
    if(now-previous>=32){
      if(previous)elapsed+=Math.min(.09,(now-previous)*.001);
      previous=now;
      draw();
    }
    request=requestAnimationFrame(animate);
  }
  function resume(){
    if(!map||hidden()||motion.matches||request)return;
    previous=0;
    request=requestAnimationFrame(animate);
  }
  function scene(next){
    if(!ctx)return;
    if(map!==next){
      map=next;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      draw();
    }
    resume();
  }
  const changes=new MutationObserver(resume);
  for(const id of ['map','battle','veil']){
    changes.observe(document.getElementById(id),{attributeFilter:['hidden']});
  }
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',resume);
  window.Nature=Object.freeze({scene});
})();
