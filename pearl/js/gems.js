/* Pearl Crack – procedural nacre, shaded once per specimen and resolution. */
(() => {
  'use strict';

  // Shadow, body, key light, reflected colour and edge light, in catalogue order.
  const palettes = [
    '625467 eadfd5 fffdfa ffb8ca a2f4f6', // milk
    '742d59 f598b0 ffe2dc ffb276 e7b5ff', // sakura
    '793a26 f4ae74 fff0be ff7489 ffe7a6', // apricot
    '223462 73b6eb e9f6ff ddabff 64ffe9', // sea mist
    '125252 63d8bc defff2 bcccff eafa7a', // mint
    '782b16 e9a341 fff2af ff7856 ffe7a3', // champagne
    '514e7f ccd7eb ffffff 8ed7ff ffe6af', // crescent
    '070820 0a1829 3c446d a3337d 12b5a1', // peacock
    '6b5074 e8c5e4 fffbf6 f09972 a4fff4', // twin
    '805c5a ecd5aa fff9e5 9ec6f9 ffa3aa', // baroque
    '59201f cb6d5d ffdbae ff95bd ffd057', // rose gold
    '121b31 8a9bb8 f9fcff 81c3ff ffdbee', // moon silver
    '1f1037 7138ac dca7ff fc628a 54c7ff', // deep purple
    '891727 fe593c ffd1a6 f62f70 ffd559', // coral
    '071339 1d5ab2 99dfff a145ed 43f7ff', // stardust
    '28113f 632761 f79a86 b667ff ffcf52', // fireworks
    '0e2451 2858a1 a8e6ff 679fff 79f6ff', // frost
    '4b0619 d11217 ff9080 ff5b15 ffd361', // festival red
    '0a0a32 162470 727ee3 e536df 18ffc9', // aurora
    '170b31 622c8a d47af0 3dbbff ffb858'  // nebula
  ].map(row => row.split(' ').map(hex => hex.match(/../g).map(n => parseInt(n,16))));
  const clamp = n => Math.max(0, Math.min(1, n));
  const tau = 2*Math.PI;
  const sq = n => n*n;
  const bell = n => Math.exp(-n*n);

  function random(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  }
  const rng=random(317);
  const noise=Float32Array.from({length:65536},()=>rng()-.5);
  function grain(x,y) {
    const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j;
    const k=(i+256*j)&65535;
    return (1-v)*(noise[k]*(1-u)+noise[(k+1)&65535]*u)
      +v*(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u);
  }

  function nacre(c,id,cx,cy,r,palette){
    const [dark,base,light,pink,blue]=palette;
    const rad=Math.ceil(r*(id===9?1.25:1)+1), size=2*rad;
    const raster=c.createImageData(size,size), pixels=raster.data;
    const rand=random(id+2);
    const metallic=[5,7,10,11,17].includes(id);
    const black=id===7||id>=14;
    for(let j=0;j<size;j++){
      for(let i=0;i<size;i++){
        let x=(i-rad+.5)/r, y=(j-rad+.5)/r;
        // The baroque pearl has asymmetric growth lobes. Bend its normals too.
        if(id===9){
          x+=.11*Math.sin(y*4+.4)-.025*Math.cos(y*9);
          y+=.08*Math.sin(x*5)-.024*Math.sin(10*x+3*y);
          x*=1.07+.06*Math.sin(10*y);
        }
        if(id===6)x*=1.17+.21*y;
        const d=x*x+y*y;
        if(d>1.01)continue;
        const z=Math.sqrt(Math.max(0,1-d));
        const fold=grain(3*x+id,3*y)*.64+grain(10*x,10*y)*.17+grain(28*x,28*y)*.045;
        const wave=22*(.8*z-.3*y+.2*x+fold*.13);
        const micro=grain(53*x,53*y)*.014+Math.sin(wave*5)*.003;
        const facing=.71*z-.38*x-.59*y+fold*.045+micro;
        const tone=clamp(.17+.8*facing-.18*d);
        const shadow=clamp(1-tone*2.1), key=clamp(tone*2-1);
        const band=bell((z-.43+fold*.12)*4);
        const sheen=.58*x-.81*y+fold*.24;
        const blush=(.14+.13*Math.sin(.28*wave+sheen*4))*(.8+.25*band);
        const edge=bell((z-.18)*7)*.46+band*.22;
        const pearl=bell((sheen+.47)*2.7)*.22+(.04+.05*Math.cos(wave+2*sheen));
        // A broad softbox with a tiny hot centre, plus a reflected silk ribbon.
        const spot=sq((x+.35)*1.15)+sq((y+.49)*1.32);
        const white=clamp(Math.exp(-spot*10)*.52+Math.exp(-spot*50)*.71+
          .45*Math.exp(-290*(sq(x+.10)+sq(y+.59)))+
          .60*bell((z-.19)*15)*bell((sheen+.18)*1.7));
        const silk=bell((z-.67+.11*x+fold*.06)*(metallic?11:6))*clamp(.6*y+.26*x+.24);
        const iridescence=(black ? .50 : .25)*bell((z-.58)*2.6);
        const rough=(rand()-.5)*3+fold*6+micro*120;
        const offset=4*(j*size+i);
        const arc=y+.3*Math.sin(x*3+z*2)+.20+fold*.27;
        const hue=7*z+4*sheen+fold*2;
        const silver=bell((z-.35-.10*x)*15)*clamp(y+.12)*.33;
        const aurora=id===18?
          clamp(.38-arc)*(.53+.32*grain(x*100+12*y,y*2)+.22*grain(x*320+45*y,y))*bell((arc+.06)*7):0;
        const fade=black ? .73 : .9;
        for(let k=0;k<3;k++){
          let color=base[k]+shadow*(dark[k]-base[k])+key*(light[k]-base[k]);
          color+=(pink[k]-color)*(blush+edge*.52)*fade;
          color+=(blue[k]-color)*(pearl+edge*.48)*fade;
          color+=iridescence*(Math.sin(hue+2.094*k)*58);
          if(id===18||id===19||id===7){
            color+=(blue[k]-color)*bell(arc*5.5)*(id===7 ? .47 : .89);
            color+=(pink[k]-color)*bell((arc-.29)*6.2)*(id===7 ? .47 : .76);
          }
          color+=silk*(light[k]-color)*(metallic ? .89 : .59);
          color+=(255-color)*clamp(white+silver+aurora);
          if(id===7)color*=.76+.24*white;
          pixels[offset+k]=color+rough;
        }
        pixels[offset+3]=255*clamp((1-Math.sqrt(d))*r+.5);
      }
    }
    // A separate scratch surface keeps the transparent edges from erasing the
    // background and lets us layer the two halves of a twin pearl.
    const temp=canvas(size);
    temp.getContext('2d').putImageData(raster,0,0);
    c.drawImage(temp,cx-rad,cy-rad);
  }
  function canvas(size){
    const el=document.createElement('canvas');
    el.width=el.height=size;
    return el;
  }
  function spot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function star(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(0,-1);
    for(let i=0;i<4;i++){c.quadraticCurveTo(.06,-.07,.77,0);c.rotate(Math.PI/2);}
    c.fillStyle=color;c.fill();c.restore();
  }
  function shine(c,x,y,r,rgb,opacity){
    const fill=c.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,'rgba('+rgb+','+opacity+')');
    fill.addColorStop(.37,'rgba('+rgb+','+opacity*.33+')');
    fill.addColorStop(1,'rgba('+rgb+',0)');
    spot(c,x,y,r,fill);
  }
  function finish(c,id){
    const rand=random(701+id);
    if([14,15,18,19].includes(id)){
      for(let i=0;i<113;i++){
        const theta=tau*rand(), d=.95*Math.sqrt(rand()), x=d*Math.cos(theta), y=d*Math.sin(theta);
        const radius=.003+rand()**3*.017;
        if(i%17===0)star(c,x,y,.047+radius,'#ffefd1ed');
        else spot(c,x,y,radius,'#fff7d6b3');
      }
    }
    if(id===15){
      for(const [x,y,r,color] of [[.12,-.03,.70,'#ffdf85'],[-.49,.37,.31,'#ffabc2'],[.48,-.49,.23,'#ffe7ac']]){
        c.save();c.translate(x,y);c.scale(r,r);
        for(let k=0;k<24;k++){
          c.rotate(tau/24);
          const length=.64+rand()*.37;
          c.lineWidth=.025;c.lineCap='round';c.strokeStyle=color;
          c.beginPath();c.moveTo(.26+rand()*.15,0);c.quadraticCurveTo(.58,.035,length-.09,.17);c.stroke();
          spot(c,length,.21,.033,color);
        }
        shine(c,0,0,.5,'255,193,83',.97);
        star(c,0,0,.28,'white');
        c.restore();
      }
    }
    if(id===16){
      c.save();c.translate(.11,.04);c.rotate(-.26);c.strokeStyle='#e9ffffee';
      c.lineJoin=c.lineCap='round';c.lineWidth=.039;
      for(let i=0;i<6;i++){
        c.rotate(tau/6);c.beginPath();
        c.moveTo(0,0);c.lineTo(0,-.74);
        for(const side of [-1,1]){
          c.moveTo(0,-.39);c.lineTo(.20*side,-.59);
          c.moveTo(0,-.54);c.lineTo(.11*side,-.67);
          c.moveTo(0,-.28);c.lineTo(.14*side,-.25);
        }
        c.stroke();spot(c,0,-.74,.044,'white');
      }
      c.restore();
    }
    if(id===17||id===19){
      const gold=c.createLinearGradient(-.71,-.23,.62,-.54);
      for(const [t,col] of [[0,'#bd6814'],[.29,'#fff8a6'],[.63,'#ed942d'],[.83,'#fff197'],[1,'#e69128']])gold.addColorStop(t,col);
      c.save();c.fillStyle=gold;c.strokeStyle='#793610';c.lineWidth=.021;
      if(id===19){
        c.translate(-.26,-.77);c.rotate(-.27);c.lineJoin='round';
        c.beginPath();c.moveTo(-.43,.19);c.lineTo(-.56,-.30);
        c.quadraticCurveTo(-.22,.07,0,-.44);
        c.quadraticCurveTo(.22,.07,.56,-.3);
        c.lineTo(.43,.19);c.quadraticCurveTo(0,.35,-.43,.19);c.closePath();c.stroke();c.fill();
        for(const x of [-.55,0,.55])spot(c,x,x===0?-.4:-.3,.062,'#fff4a3');
        for(const x of [-.29,0,.29]){
          spot(c,x,x===0 ? .105 : .067,.072,'#ac6013');spot(c,x,x===0 ? .105 : .067,.05,x?'#8839a6':'#e41658');
        }
      }else{
        c.rotate(.38);
        for(let i=0;i<2;i++){
          c.rotate(Math.PI);
          c.beginPath();c.moveTo(-.98,.14);c.quadraticCurveTo(0,.67,.98,.14);
          c.quadraticCurveTo(.05,.47,-.98,.14);c.fill();
        }
        c.rotate(-.38);c.translate(.26,.086);c.rotate(-.18);
        for(let i=0;i<5;i++){
          c.rotate(tau/5);c.beginPath();c.ellipse(0,-.154,.091,.15,0,0,tau);c.fill();
        }
        spot(c,0,0,.11,'#b22417');spot(c,0,0,.062,'#fff7b8');
      }
      c.restore();
    }
  }
  function bake(id,edge){
    const el=canvas(edge), c=el.getContext('2d');
    const r=edge*.4;
    c.translate(edge/2,edge/2);
    const shade=palettes[id];
    shine(c,0,0,r*1.25,shade[4].join(','),id>=14 ? .71 : .36);
    if(id===8){
      nacre(c,id,-r*.29,-r*.31,r*.67,shade);
      shine(c,0,r*.15,.62*r,'42,18,45',.86);
      nacre(c,id,r*.34,r*.34,r*.59,palettes[0]);
    }else{
      if(id===19)c.translate(.06*r,.13*r);
      const size=id===19?r*.85:id===9?r*.889:r;
      nacre(c,id,0,0,size,shade);
      c.scale(size,size);
      finish(c,id);
    }
    return el;
  }
  // Keep the most recently used surfaces within a 16 MiB RGBA budget.
  const cache=new Map();
  let cachedPixels=0;
  const spark=canvas(128);
  const glow=spark.getContext('2d');
  shine(glow,64,64,64,'255,245,201',.63);
  star(glow,64,64,60,'white');
  // For a growing reveal, give the final radius so we bake only once.
  function draw(ctx,id,x,y,r,time=0,finalRadius=r){
    if(!(r>0)||!Number.isInteger(id)||!palettes[id])return;
    const m=ctx.getTransform();
    const pixels=Math.max(r,finalRadius)*Math.hypot(m.a,m.b)*2.5;
    const edge=pixels<=88?88:pixels<=144?144:pixels<=260?256:pixels<=460?448:768;
    const key=id*1000+edge;
    let item=cache.get(key);
    if(item){
      cache.delete(key);
    }else{
      while(cachedPixels+edge*edge>4*1024*1024){
        const oldest=cache.keys().next().value;
        cachedPixels-=cache.get(oldest).width**2;
        cache.delete(oldest);
      }
      item=bake(id,edge);
      cachedPixels+=edge*edge;
    }
    cache.set(key,item);
    ctx.save();
    ctx.drawImage(item,x-r*1.25,y-r*1.25,r*2.5,r*2.5);
    const k=id===19 ? .37 : id===8?-.55:-.36;
    const h=id===19?-.36:id===8?-.60:-.51;
    const w=r*(.34+.09*Math.sin(time*2.65+id));
    ctx.globalAlpha*=.7+.2*Math.sin(time*2.65+id);
    ctx.drawImage(spark,x+(k*r)-w/2,y+h*r-w/2,w,w);
    ctx.restore();
  }
  window.Gems=Object.freeze({draw});
})();
