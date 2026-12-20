/* A little nacre theatre. Logical coordinates are centred in a 480 × 360
   view, with a separate local origin at the hinge of the shell. */
(() => {
  'use strict';
  const {sin,cos,PI,abs,min,max}=Math, TAU=PI*2;
  const mix=(a,b,k)=>a+(b-a)*k;
  const clamp=x=>max(0,min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const colors={
    shallow:['#22376a','#41629b','#649cc5','#87e9e2','#f5ffea','#f0c9ee','#a597e5'],
    coral:  ['#632849','#a74366','#ed7685','#ffb394','#fff4ce','#ffe0e3','#bc6cb8'],
    deep:   ['#130f40','#39358a','#6753bb','#49cadb','#d8fff4','#d7aeff','#8c67f1'],
    daily:  ['#50205d','#954779','#c37db7','#ffbe82','#ffffdd','#feedd1','#ff91b9'],
    relief: ['#123968','#166286','#32adb0','#72e7cb','#f5ffe3','#ffddce','#8eb9ff']
  };
  function seed(){
    let state=45349;
    return ()=>((state=Math.imul(state,16807)>>>0)/4294967296);
  }
  function ramp(g,stops){
    stops.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  const grad=(c,x,y,u,v,...stops)=>ramp(c.createLinearGradient(x,y,u,v),stops);
  function dot(c,x,y,r,paint,ry=r){
    c.beginPath(); c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=paint;c.fill();
  }
  function aura(c,x,y,rx,ry,color){
    c.save();c.translate(x,y);c.scale(rx,ry);
    dot(c,0,0,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[color,[.46,color.slice(0,7)+Math.round(parseInt(color.slice(-2),16)*.36).toString(16).padStart(2,'0')],color.slice(0,7)+'00']));
    c.restore();
  }
  function line(c,path,paint,width){
    c.strokeStyle=paint;c.lineWidth=width;c.stroke(path);
  }
  function fill(c,path,paint){
    c.fillStyle=paint;c.fill(path);
  }
  function flint(c,x,y,r,alpha=1,col='#fffad3'){
    c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(0,-1.45);
    for(const [u,v] of [[1,0],[0,1.45],[-1,0],[0,-1.45]]) c.quadraticCurveTo(0,0,u,v);
    c.fillStyle=col;c.fill();
    c.restore();
  }
  function bead(c,x,y,r){
    const g=c.createRadialGradient(x-r*.28,y-r*.4,r*.02,x,y,r);
    dot(c,x,y,r,ramp(g,['#fffef2','#fff4c7','#f3bd5e','#b65f25','#ffd784','#6d3717']));
  }
  function reef(c,rnd,side){
    c.save();c.scale(side,1);c.translate(-192,141);
    // Depth silhouettes and fern-like blades behind the coral.
    for(let i=0;i<33;i++){
      const x=rnd()*119-64,y=rnd()*24-23,h=15+rnd()*101,d=rnd()*65-38;
      const g=grad(c,x,y,x+d,y-h,'#082235','#0d4753',i%3?'#1d7d86':'#168e87');
      const p=new Path2D();
      p.moveTo(x,y);p.bezierCurveTo(x+4,y-h*.5,x+d+27,y-h*.45,x+d,y-h);
      p.bezierCurveTo(x+d+9,y-h*.45,x-18,y-h*.4,x,y);
      c.globalAlpha=.1+rnd()*.35;
      fill(c,p,g);
    }
    function fan(x,y,r,a,n){
      const bend=a+(rnd()-.5)*.56;
      const tx=x+sin(bend)*r,ty=y-cos(bend)*r;
      const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(x+sin(a)*r*.66,y-cos(a)*r*.66,tx,ty);
      line(c,p,['#ffa898','#eb897e','#a75a71','#743f5b','#3f3555','#132940'][n],n*1.15+1.4);
      if(!n){dot(c,tx,ty,.8,'#ffe2bb');return;}
      fan(tx,ty,r*.77,bend+.19+rnd()*.35,n-1);
      fan(tx,ty,r*.83,bend-.18-rnd()*.36,n-1);
    }
    c.globalAlpha=.8;fan(5,-5,27,.03,5);
    fan(47,9,17,-.2,4);
    for(let i=0;i<16;i++){
      const x=rnd()*126-47,y=rnd()*18-3,h=12+rnd()*43,d=rnd()*47-14;
      const p=new Path2D();
      p.moveTo(x,y);p.quadraticCurveTo(x+d-25,y-h*.6,x+d,y-h);p.quadraticCurveTo(x+d+9,y-h*.48,x,y);
      fill(c,p,grad(c,x,y,x+d,y-h,'#051c2f','#0a4d60',i%3?'#2b9498':'#639f91'));
      const v=new Path2D();v.moveTo(x,y);v.quadraticCurveTo(x+d-10,y-h*.6,x+d,y-h);
      line(c,v,'#80d3bc80',.7);
    }
    c.restore();
  }
  function seafloor(c){
    const rnd=seed();
    c.fillStyle=grad(c,0,-180,0,180,'#061c2c','#0d5061','#0d405d','#0a324a','#061c2c');
    c.fillRect(-240,-180,480,360);
    aura(c,8,-143,248,264,'#43b7c586');
    for(let i=0;i<33;i++){
      const x=rnd()*290-130,w=1+28*rnd();
      const p=new Path2D();p.moveTo(x,-178);p.lineTo(x-w,-178);p.lineTo(x*2.4-150-w*2.7,155);p.lineTo(x*2.4-150,155);
      c.globalAlpha=rnd()*.086;
      fill(c,p,grad(c,x,-174,x,140,'#6bf4ff','#83efde','#30ccb000'));
    }
    c.globalAlpha=1;
    for(let i=0;i<145;i++){
      const x=rnd()*460-230,y=rnd()*310-170;
      dot(c,x,y,.2+rnd()*.86,'#7fe9e871');
      if(i%9===0)aura(c,x,y,6,6,'#9cffe952');
    }
    aura(c,0,125,238,36,'#4095a397');
    for(let i=0;i<1000;i++){
      const x=rnd()*464-232,y=122+sin(x*.044)*5+(rnd()-.44)*rnd()*82;
      dot(c,x,y,.14+rnd()*1.36,i%7?'#4f969953':'#f7d48a7d',.14+rnd()*.85);
    }
    for(let i=0;i<25;i++){
      const x=rnd()*360-180,y=121+rnd()*35;
      dot(c,x,y,rnd()*12,'#94cdcb42',rnd()*.54);
    }
    reef(c,rnd,1);reef(c,rnd,-1);
    c.fillStyle=grad(c,-240,0,240,0,'#061c2c',[.04,'#061c2c9a'],[.23,'#061c2c00'],[.77,'#061c2c00'],[.96,'#061c2c9a'],'#061c2c');
    c.fillRect(-240,-180,480,360);
    c.fillStyle=grad(c,0,-180,0,180,'#061c2c',[.09,'#061c2c90'],[.23,'#061c2c00'],[.8,'#061c2c00'],[.96,'#061c2cce'],'#061c2c');
    c.fillRect(-240,-180,480,360);
  }
  // Each valve is a fan of 13 curved ribs. Their edges share a scalloped
  // outer lip. The inside of the upper shell comes into view at half-turn.
  const count=13;
  const perimeter=(s,amplitude)=>amplitude*Math.cos(s*PI*count);
  function valve(inner,lower){
    const width=inner?157:164;
    function xy(s,v){
      const side=s*s;
      const ripple=perimeter(s,lower?3.5:5.5);
      const x=(sin(s*1.48)*width+ripple*s*.68)*v*(1+(.2+.73*side)*(1-v));
      const yOuter=lower?103-68*side+ripple:
        inner?-167+119*side-ripple:147-62*side+ripple;
      const arch=lower?92:inner?48:95;
      const y=yOuter*v-arch*v*(1-v)*(.82+side*.83);
      return [x,y];
    }
    const crest=(a,b,v=1,n=18)=>{
      const path=new Path2D();
      for(let j=0;j<=n;j++){
        const [x,y]=xy(mix(a,b,j/n),v);
        if(j)path.lineTo(x,y);else path.moveTo(x,y);
      }
      return path;
    };
    const zone=(a,b,end=1,start=0)=>{
      const path=new Path2D();
      path.moveTo(...xy(a,start));
      for(let i=1;i<=10;i++)path.lineTo(...xy(a,mix(start,end,i/10)));
      for(let j=1;j<=16;j++)path.lineTo(...xy(mix(a,b,j/16),end));
      for(let i=1;i<=10;i++)path.lineTo(...xy(b,mix(end,start,i/10)));
      path.closePath();
      return path;
    };
    const lip=crest(-1,1,1,208);
    const full=new Path2D();
    full.moveTo(0,0);
    for(let i=1;i<=16;i++)full.lineTo(...xy(-1,i/16));
    for(let j=1;j<=208;j++)full.lineTo(...xy(j/104-1,1));
    for(let i=15;i>=0;i--)full.lineTo(...xy(1,i/16));
    full.closePath();
    return {xy,crest,zone,lip,full};
  }
  function gild(c,path,strength=1){
    const gold=grad(c,-160,0,160,0,'#a9612a','#fff2ac','#ce8136','#ffea97','#fffcd6','#cd7326','#fffac5','#e18c35','#ffdb7a');
    line(c,path,'#613522',7*strength);
    line(c,path,gold,5*strength);
    c.save();c.translate(0,-1.35*strength);line(c,path,'#fffbd3df',1.2*strength);c.restore();
  }
  function shell(c,palette,lower,inner){
    const {xy,zone,crest,lip,full}=valve(inner,lower);
    const [shade,base,mid,opal,light,rose,iris]=palette;
    const y=xy(0,1)[1];
    if(!lower){
      c.save();c.translate(0,6);line(c,lip,shade,9);line(c,lip,iris,5);line(c,lip,light,1);c.restore();
    }else{
      // Striated outer cup visible beneath the lower lip.
      const h=30;
      const basePath=new Path2D(lip);
      basePath.bezierCurveTo(137,y+h*.32,84,y+h,0,y+h);
      basePath.bezierCurveTo(-84,y+h,-137,y+h*.32,...xy(-1,1));
      fill(c,basePath,grad(c,-155,0,155,0,shade,mid,iris,opal,iris,mid,shade));
      c.save();c.clip(basePath);
      for(let i=0;i<count;i++){
        const [l,yl]=xy(2*i/count-1,1),[r,yr]=xy((2*i+2)/count-1,1);
        const [x,top]=xy((2*i+1)/count-1,1);
        const strip=new Path2D();
        strip.moveTo(l,yl-6);
        strip.lineTo(r,yr-6);
        strip.quadraticCurveTo(r*.98,yr+26,r*.55,y+h+8);
        strip.lineTo(l*.55,y+h+8);
        strip.quadraticCurveTo(l*.98,yl+26,l,yl-6);
        fill(c,strip,grad(c,l,yl,r,yr,shade,mid,opal,light,rose,iris,shade));
        const rib=new Path2D();
        rib.moveTo(x,top);rib.quadraticCurveTo(x*.98,top+26,x*.55,y+h+8);
        line(c,rib,light+'73',3);
      }
      fill(c,basePath,grad(c,-154,0,150,0,shade+'ca',iris+'47',mid+'6f',rose+'67',base+'67',shade+'ec'));
      fill(c,basePath,grad(c,0,y-2,0,y+h+4,shade+'33',shade+'77','#160d31ef'));
      line(c,lip,shade+'5e',18);
      aura(c,-87,y-7,44,13,light+'87');
      c.restore();line(c,basePath,shade,1.8);
    }
    fill(c,full,base);
    for(let i=0;i<count;i++){
      const a=i*2/count-1,b=a+2/count;
      const [x1,y1]=xy(a,.92),[x2,y2]=xy(b,.92);
      const strip=zone(a,b);
      const paint=inner||lower?
        grad(c,x1,y1,x2,y2,iris,mid,opal,rose,light,rose,iris):
        grad(c,x1,y1,x2,y2,base,mid,opal,light,rose,iris,base);
      fill(c,strip,paint);
      // A secondary highlight follows the ridge with its own curvature.
      fill(c,zone(a+.16*(b-a),a+.38*(b-a)),light+'57');
      fill(c,zone(b-.18*(b-a),b-.03*(b-a)),shade+'44');
      for(let j=1;j<16;j++){
        const at=mix(a,b,j/16);
        fill(c,zone(at,at+(b-a)*.014,1,.04),j%2?light+'60':base+'38');
      }
    }
    c.save();c.clip(full);
    const center=inner||lower?
      grad(c,0,0,0,y,shade,iris,rose+'a9',light+'48',opal+'30',light+'70'):
      grad(c,0,0,0,y,shade,mid+'66',rose+'6a',opal+'97',light+'0a',base+'88',iris+'52');
    fill(c,full,center);
    {
      const rnd=seed();
      for(let j=0;j<58;j++){
        const t=.14+.85*j/58;
        const a=rnd()*1.25-1,b=min(1,a+.18+rnd()*1.4);
        line(c,crest(a,b,t,115),j%3?light+'68':iris+'55',.16+rnd()*.66);
      }
      for(let i=0;i<320;i++){
        const [x,y1]=xy(rnd()*2-1,.18+rnd()*.81);
        dot(c,x,y1,.16+rnd()*.9,i%4?light+'75':'#ffffffbf',.14+rnd()*.54);
      }
    }
    if(inner||lower){
      aura(c,0,y*.37,166,abs(y)*.68,'#fffcdbee');
      aura(c,49,y*.4,84,abs(y)*.55,rose+'cd');
      aura(c,-58,y*.3,71,abs(y)*.49,opal+'bd');
    }else{
      aura(c,-38,y*.43,156,abs(y)*.29,'#fffbe89b');
      aura(c,97,y*.46,57,abs(y)*.4,opal+'97');
      aura(c,8,y*.15,135,abs(y)*.26,iris+'a0');
    }
    c.restore();
    line(c,full,light+'d5',1.7);
    line(c,crest(-1,1,.962,195),light,1.3);
    line(c,crest(-1,1,.945,195),base+'99',1.3);
    gild(c,lip);
    for(let i=0;i<=count;i++){
      const s=i*2/count-1;
      const [x1,y1]=xy(s,1);
      bead(c,x1,y1,3.1);
      if(!lower){
        const seam=new Path2D();seam.moveTo(x1,y1);
        for(let q=1;q<=12;q++)seam.lineTo(...xy(s,1-q/14));
        line(c,seam,'#4c296b55',2.1);
        c.save();c.translate(.72,-.2);line(c,seam,'#fffcd2c9',.85);c.restore();
        for(let k=1;k<=4;k++)bead(c,...xy(s,1-k*.023),2.15-k*.22);
      }
    }
  }
  // A tied ribbon sits on the gift valve and lifts away with it.
  function ribbon(c,wrap){
    const [shade,mid,light]=wrap==='rose'?['#5c0926','#d93263','#ffc2bf']:
      wrap==='tide'?['#04344e','#009d98','#acfbee']:['#66311a','#da8733','#fffeba'];
    c.save();
    c.translate(0,60);
    aura(c,0,14,109,55,'#240835b3');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const tail=new Path2D('M 0 0 C 33 0 34 42 83 43 L 66 51 L 72 65 C 19 59 26 24 0 11 Z');
      fill(c,tail,grad(c,22,41,69,6,shade,mid,light,mid,shade));
      line(c,tail,'#ffeb98',1);
      const loop=new Path2D('M 4 -7 C 38 -42 67 -48 70 -13 C 79 20 54 32 6 9 Z');
      fill(c,loop,grad(c,1,-21,68,-15,shade,mid,light,mid,light,mid,shade));
      line(c,loop,'#fff1a4',1.3);
      const fold=new Path2D('M 10 4 Q 60 -15 65 4 C 69 13 45 22 10 4 Z');
      fill(c,fold,grad(c,10,0,67,0,shade,mid,shade));
      line(c,fold,light,1.2);
      const crease=new Path2D('M 7 -3 Q 34 -22 55 -22 Q 36 -16 7 -3');
      fill(c,crease,shade+'82');
      c.restore();
    }
    bead(c,0,0,17);
    dot(c,0,0,13,grad(c,-5,-10,4,13,light,mid,shade,light));
    for(let j=0;j<16;j++)bead(c,15*sin(j*PI/8),15*cos(j*PI/8),1.9);
    flint(c,0,0,8);flint(c,-11,-10,5);
    c.restore();
  }
  function makeLayer(painter){
    const panel=document.createElement('canvas');
    panel.width=960;panel.height=720;
    const art=panel.getContext('2d');
    art.scale(2,2);art.translate(240,180);
    art.lineCap=art.lineJoin='round';
    painter(art);
    return panel;
  }
  let background,lastKey;
  const layers=new Map();
  // Only the three visible sides need textures. Project them about the
  // shared hinge rather than redrawing thousands of nacre lines per frame.
  function display(c,key,p,lower,wrap){
    const texture=wrap?'gift-'+key:key;
    if(texture!==lastKey){layers.clear();lastKey=texture;}
    const inside=p>.5;
    const index=lower?2:Number(inside);
    if(!layers.has(index)){
      layers.set(index,makeLayer(ctx=>{
        ctx.translate(0,index?12:-85);
        shell(ctx,colors[key],lower,index===1);
        if(wrap&&index===0)ribbon(ctx,wrap);
      }));
    }
    c.save();
    const turn=cos(PI*p);
    const angle=(1-turn)/2;
    const hinge=mix(-36,12,angle);
    if(lower){
      c.translate(0,hinge);
      c.scale(1,mix(1.16,1,angle));
    }else{
      c.translate(0,hinge-49*(1-smooth(angle/.46)));
      c.scale(1,max(.023,abs(turn)));
    }
    c.translate(0,index?-12:85);
    c.drawImage(layers.get(index),-240,-180,480,360);
    c.restore();
    if(!lower&&abs(turn)<.2){
      c.save();
      c.globalAlpha=1-abs(turn)*5;
      const y=hinge;
      aura(c,0,y,177,45,'#fffac5e6');
      aura(c,0,y,158,9,'#fffce0f7');
      c.restore();
    }
  }
  function bubble(c,x,y,r){
    const g=c.createRadialGradient(x,y,r*.5,x,y,r);
    dot(c,x,y,r,ramp(g,['#fff8ff00','#a2d9ff2b','#abfaffba']));
    dot(c,x-r*.33,y-r*.57,r*.23,'#e4ffffcc',r*.13);
  }
  function draw(c,{width,height,time=0,progress=0,kind,pearl,reduce,wrap}){
    if(!(height>0&&width>0))return;
    const t=reduce?0:time;
    const p=clamp(progress);
    const key=kind==='gift'?(wrap==='rose'?'coral':wrap==='tide'?'relief':'daily'):
      Object.hasOwn(colors,kind)?kind:'shallow';
    const palette=colors[key];
    const bow=kind==='gift'?wrap||'gold':null;
    c.save();c.translate(width/2,height/2);
    c.lineJoin=c.lineCap='round';
    if(!background)background=makeLayer(seafloor);
    c.drawImage(background,-width/2,-height/2,width,height);
    const scale=min(width/442,height/360);
    c.scale(scale,scale);
    const rnd=seed();
    for(let n=0;n<36;n++){
      const x=(n%2?1:-1)*(68+rnd()*145)+sin(t*.7+n)*7;
      const y=146-((rnd()*315+t*(6+rnd()*7))%315);
      const r=.7+rnd()**2*6.4;
      c.globalAlpha=.75*smooth((169+y)/45)*smooth((146-y)/12);
      if(n%5===1)flint(c,x,y,r,.7);else bubble(c,x,y,r);
    }
    c.globalAlpha=1;
    aura(c,0,127,159,18,'#02091cf4');
    aura(c,0,124,113,11,'#03112df4');
    c.translate(0,4*sin(t*1.62)-sin(PI*p)*3);
    c.rotate(.024*sin(t*.92)*(1-p));
    aura(c,0,-10,223,151,palette[3]+'64');
    display(c,key,p,true,bow);
    aura(c,0,68,110,19,'#14092bbb');
    if(p<.96){
      c.save();c.globalAlpha=1-smooth((p-.65)/.31);
      aura(c,0,71,134,32,'#fff9e7ed');
      aura(c,0,70,64,35,'#fffce8ff');
      c.restore();
    }
    display(c,key,p,false,bow);
    if(p<.54){
      c.save();c.globalAlpha=(.88+sin(t*2.1)*.12)*(1-smooth(p*2.3));
      c.globalCompositeOperation='lighter';
      aura(c,0,75,109,13,'#ffe8a3cf');
      aura(c,0,75,41,29,'#ffc89397');flint(c,0,74,8);
      c.restore();
    }
    const reveal=smooth((p-.37)/.57);
    if(reveal>0){
      const y=66-63*reveal+2*sin(t*1.96);
      aura(c,0,75,84,17,'#512260ad');
      aura(c,0,y,116,106,'#fff4b7c1');
      if(pearl&&window.Gems)window.Gems.draw(c,pearl.id,0,y,63*reveal,t,63);
    }
    if(!reduce&&p>0&&p<1){
      for(let j=0;j<48;j++){
        const v=clamp((p-.07-rnd()*.26)/.68);
        const x=(j%2?1:-1)*(rnd()*61+v*(81+rnd()*106));
        const y=72-v*(150+rnd()*110)-v*(1-v)*290+v*v*270;
        c.globalAlpha=sin(PI*v);
        if(j%3===0)flint(c,x,y,2+rnd()*6);else bubble(c,x,y,1+rnd()*4);
      }
      c.globalAlpha=1;
    }
    for(let n=0;n<17;n++){
      const a=TAU*n/17;
      const x=sin(a)*mix(137,85,p),y=cos(a)*80;
      const flash=max(0,cos(n*24.51+t*1.91))**7;
      if(flash<.06)continue;
      aura(c,x,y,18*flash,18*flash,'#fffcabc7');
      flint(c,x,y,7*flash);
    }
    c.restore();
  }
  window.Oyster={draw};
})();
