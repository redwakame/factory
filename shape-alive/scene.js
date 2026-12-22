/* The street is a 1200 × 600 stage. The same frame is used for play,
   instant photos and the two takes on the final contact sheet. */
window.PizzaScene = (() => {
  'use strict';
  const E=window.PizzaEngine;
  const imgs={}, W=1200, H=600;
  const artKeys=[...Object.keys(E.parts),'open','closed','pizza','seesaw','pivot'];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const road=534, axle=489;
  function load(name,url) {
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{imgs[name]=img;resolve();};
      img.onerror=()=>reject(new Error(name));
      img.src=url;
    });
  }
  async function init(){
    await Promise.all([load('rider','rider.webp'),load('plaza','plaza.webp'),
      ...artKeys.map(k=>load(k,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(PizzaArt(k))))]);
    const ghost=document.createElement('canvas');
    ghost.width=690;ghost.height=460;
    const c=ghost.getContext('2d');
    c.drawImage(imgs.rider,0,0,690,460);
    const data=c.getImageData(0,0,690,460),d=data.data;
    for(let i=0;i<d.length;i+=4){
      const t=(d[i]*.25+d[i+1]*.6+d[i+2]*.15)/255;
      d[i]=8+205*t*t;d[i+1]=126+129*t;d[i+2]=142+113*t;
    }
    c.putImageData(data,0,0);imgs.ghost=ghost;
  }
  function draw(c,k,x,y,w,rot=0){
    const im=imgs[k],h=w*im.height/im.width;
    c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  function oval(c,x,y,rx,ry,fill){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
  }
  function shadow(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w,w/8);
    const grad=c.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'#53210b9c');grad.addColorStop(1,'#56220700');
    oval(c,0,0,1,1,grad);c.restore();
  }
  function lines(c,x,y,r,t=0){
    c.save();c.translate(x,y);c.rotate(t);
    for(let i=0;i<10;i++){
      c.rotate(Math.PI/5);
      c.beginPath();c.moveTo(0,-r*.58);c.lineTo(0,-r*(i%2?.81:1));
      c.lineCap='round';c.lineWidth=9;c.strokeStyle='#be5719';c.stroke();
      c.lineWidth=5;c.strokeStyle='#fff796';c.stroke();
    }c.restore();
  }
  function scooter(c,x,y,w,angle,gear,options={}){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/600,w/600);
    const ghost=options.ghost;
    if(ghost){c.globalAlpha=.8;c.shadowBlur=9;c.shadowColor='#c4ffff';}
    draw(c,ghost?'ghost':'rider',0,-200,600);
    c.shadowBlur=0;
    // Turn each hub about its own axle. The tyre stays in contact with the road.
    for(const cx of [-149,162]){
      const cy=-63,rot=options.roll||0;
      c.save();c.translate(cx,cy);c.beginPath();c.arc(0,0,45,0,Math.PI*2);c.clip();
      c.rotate(rot);draw(c,ghost?'ghost':'rider',-cx,-200-cy,600);c.restore();
    }
    if(!ghost){
      if(options.box!==false)draw(c,'closed',-189,-205,170);
      if(gear)gear.forEach((key,i)=>{
        if(key){
          const [a,b]=[[-188,-210],[-148,-141],[120,-214]][i];
          draw(c,key,a,b,key==='spring'?41:76);
        }
      });
    }
    c.restore();
  }
  function arc(c,x,y,r){
    c.save();c.translate(x,y);c.lineWidth=5;
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(-r,i*19);c.quadraticCurveTo(-r*.4,i*18-25,0,i*18-16);
      c.strokeStyle=i===1?'#f9992d':'#fffbea';c.stroke();
    }c.restore();
  }
  function pointer(c,x,y,ghost){
    c.save();c.translate(x,y);
    if(ghost){
      oval(c,0,0,20,20,'#009fa9');c.lineWidth=4;c.strokeStyle='white';c.stroke();
      c.beginPath();c.moveTo(0,-12);c.lineTo(0,1);c.lineTo(9,5);c.stroke();
    }else{
      c.beginPath();c.moveTo(-16,-12);c.lineTo(16,-12);c.lineTo(0,12);c.closePath();
      c.lineJoin='round';c.strokeStyle='#fff7d7';c.lineWidth=10;c.stroke();
      c.strokeStyle='#652701';c.lineWidth=5;c.stroke();c.fillStyle='#ffbf1e';c.fill();
    }
    c.restore();
  }
  // Label the two scooters on the title scene only, keeping photos clean.
  function badge(c,x,y,text,blue,compact){
    const size=compact?34:29;
    c.save();c.translate(x,y);
    c.font='900 '+size+'px system-ui, sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    const half=c.measureText(text).width*.5;
    c.lineCap='round';
    for(const [color,pad] of [['#fff5ce',10],[blue?'#026175':'#a53010',0]]){
      c.beginPath();c.moveTo(-half,0);c.lineTo(half,0);
      c.strokeStyle=color;c.lineWidth=size*1.42+pad;c.stroke();
    }
    c.fillStyle='#fffbea';c.fillText(text,0,0);
    c.restore();
  }
  function plank(c,tilt){
    shadow(c,E.pivot,555,350);
    draw(c,'pivot',E.pivot,520,121);
    draw(c,'seesaw',E.pivot,axle,602,tilt);
    oval(c,E.pivot,axle,13,13,'#783213');oval(c,E.pivot,axle,10,10,'#ffbc22');
    oval(c,E.pivot-2,axle-3,4,4,'#fff8bb');
  }
  function ground(x,tilt){
    const edge=Math.min(x-231,890-x);
    return road+(axle-17+(x-E.pivot)*Math.tan(tilt)-road)*clamp(edge/95,0,1);
  }
  // A loaded rack transfers momentum to the box. Components reduce lift,
  // slide and pitch. The projected arc is anchored at the measured hit.
  function stunt(c,evt,result,gear,sec,tilt){
    const f=result.fault, water=f===0, roll=f===2;
    const t=clamp(sec,0,1.2), a=clamp(t/1.2,0,1);
    const x=evt.x+(1008-evt.x)*a;
    const z=4*a*(1-a);
    const releaseTilt=-.13+.216*clamp((evt.x-405)/151,0,1)*(1-clamp(evt.difference/11.4,0,1));
    const y=ground(evt.x,releaseTilt)*(1-a)+road*a-z*(f<0?53:143);
    const angle=releaseTilt*(1-z)*(1-a)+(roll?-Math.min(1.05,t*1.9):f===1?.27*z:-.29*z);
    const drop=f!==-1&&sec>.09;
    const w=350;
    shadow(c,x,road+4,139);
    if(sec<.24)lines(c,evt.x-66,ground(evt.x,tilt),68,sec);
    scooter(c,x,y,w,angle,gear,{box:!drop,roll:x/38});
    if(drop){
      const u=clamp((t-.09)/1.11,0,1);
      const bx=evt.x-100, by=ground(evt.x,releaseTilt)-175;
      const dest=water?1085:roll?evt.x-167:1121;
      const end=water?404:531;
      const height=[234,184,142][f]+clamp(result.stress[f]*.45,0,32);
      const px=bx+(dest-bx)*u**(roll?1:.59),py=by+(end-by)*u-4*height*u*(1-u);
      const spin=(roll?-1:1)*u;
      if(sec<.97)draw(c,'open',px+(roll?90:-175)*u,py-21,114,spin*2.1);
      if(!water||u<1)draw(c,'pizza',px+22,py,99,spin*2);
      if(sec>.39&&sec<.78)arc(c,px-37,py+29,60);
      if(u>=1){
        lines(c,dest,end,49);
        if(water)for(let i=0;i<12;i++){
          const dt=sec-1.2;
          oval(c,dest+(i-5)*dt*56,end-dt*(200+i%4*74)+920*dt*dt,6,10,'#b3f9ff');
        }
      }
    }
    if(result.success&&sec>.65)for(let i=0;i<52;i++){
      const t=sec-.65;
      c.fillStyle=['#ffd038','#e7572c','#10b4af','#fff9de'][i%4];
      c.save();c.translate(980+Math.sin(12*i)*t*490,345-t*(240+i%9*54)+410*t*t);c.rotate(i+5*t);
      c.fillRect(-4,-7,8,14);c.restore();
    }
    return x;
  }
  function paint(canvas,frame){
    const c=canvas.getContext('2d');
    const {mode,ride,echo,evt,result,gear,sec=0}=frame;
    c.save();c.scale(canvas.width/W,canvas.height/H);
    c.drawImage(imgs.plaza,0,0,W,H);
    const hero=mode==='ready';
    const compact=canvas.clientWidth/canvas.clientHeight<1.43;
    const tick=ride?.tick||0;
    const phase=echo ? (tick-E.delay-echo.gateAt)/E.hz+sec : -1;
    // A scooter on the right depresses the board. When yesterday's wheels
    // hit the other side, the rider's end rises back up against its stop.
    const loaded=ride?clamp((ride.x-405)/151,0,1):0;
    const lift=clamp(phase/.19,0,1);
    const tilt=hero?-.17:-.13+.216*loaded*(1-lift);
    plank(c,tilt);
    const echoTime=tick-E.delay+Math.min(10,Math.floor(sec*60));
    if(hero||echo&&echoTime>=0){
      const x=hero?(compact?406:306):echo.path[Math.min(echoTime,echo.path.length-1)];
      const y=ground(x,tilt);
      const size=hero?(compact?209:264):225;
      shadow(c,x,y,size*.42);
      scooter(c,x,y,size,tilt,null,{ghost:true,roll:x/24});
      if(hero&&!frame.hideTags)badge(c,x-36,y-size*.81,frame.en?'Echo':'分身',true,compact);
      else pointer(c,x-32,y-size*.72,true);
      if(hero||Math.abs(echoTime-echo.gateAt)<9)lines(c,x+53,y,37);
    }
    let focus=620;
    if(hero){
      focus=600;
      const x=compact?627:656;
      shadow(c,x,454,198);
      arc(c,x-120,234,compact?52:100);
      scooter(c,x,405,compact?401:462,-.24,null,{box:false,roll:1.3});
      if(!frame.hideTags)badge(c,x+24,compact?94:58,frame.en?'You':'你',false,compact);
      else pointer(c,x+24,compact?111:71,false);
      const boxX=compact?801:935;
      draw(c,'open',boxX,110,compact?111:155,.35);
      draw(c,'pizza',boxX+(compact?48:83),180,compact?84:105,.2);
      arc(c,boxX-70,129,compact?34:58);
    }else if(evt){
      focus=stunt(c,evt,result,gear,sec,tilt);
    }else{
      const x=ride.x,y=ground(x,tilt),w=350;
      const angle=tilt*clamp(Math.min(x-185,935-x)/113,0,1);
      shadow(c,x,road+3,145);
      scooter(c,x,y,w,angle,gear,{roll:x/37,box:mode!=='record'});
      pointer(c,x+18,y-w*.72,false);
      focus=x;
    }
    c.restore();
    // Keep the blue rider and the box together in narrow accident shots.
    const center=compact&&evt&&!result.success?clamp(focus-95,475,623):focus;
    canvas.style.objectPosition=clamp((center-280)/6.4,0,100)+'% 50%';
  }
  return {init,paint};
})();
