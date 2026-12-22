// Four invocations share the cast timeline and the board's actual feet positions.
// No combat state is written here. The caller resolves the action after the return.
(() => {
  'use strict';
  const themes={
    shen:{name:'劍神 · 萬劍歸潮',color:'#62fff3',sounds:['draw','slash1','slash3','critical']},
    zi:{name:'雷神 · 九霄鳴鼓',color:'#c3a2ff',sounds:['seal','thunder','stone','thunder']},
    su:{name:'女媧 · 五色補天',color:'#88ffbf',sounds:['jade','water','select','select','select','select','ice','heal','rare']},
    ye:{name:'武神 · 鎮岳破軍',color:'#ff9751',sounds:['guard','twins','golem','earth']}
  };
  const clamp=x=>Math.max(0,Math.min(x,1));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const TAU=Math.PI*2;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function make(parent,tag,cls){
    const node=document.createElement(tag);
    node.className=cls;
    parent.append(node);
    return node;
  }
  async function illustration(id){
    const picture=new Image();
    picture.className='divine-god';
    picture.alt='';
    picture.src='art/god-'+id+'.webp';
    let timer;
    try{
      await Promise.race([picture.decode(),new Promise((_,fail)=>{timer=setTimeout(fail,5500);})]);
    }finally{clearTimeout(timer);}
    return picture;
  }
  // Particle, projectile and impact positions all use viewport coordinates.
  const launch=i=>700+170*i, flight=490;
  function paintFX(ctx,id,color,t,W,H,p,target,allies,art){
    ctx.clearRect(0,0,W,H);
    const unit=Math.min(W,H);
    const phase=(start,duration)=>clamp((t-start)/duration);
    const point=(x,y)=>({x,y});
    function line(a,b,width,ink){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
      ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
    }
    function circle(pos,r,alpha,ink,flat=1){
      if(alpha<=0||r<=0)return;
      ctx.save();ctx.translate(pos.x,pos.y);ctx.scale(1,flat);
      ctx.globalAlpha=clamp(alpha);
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'#fffde4');g.addColorStop(.23,ink);g.addColorStop(1,ink+'00');
      ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);
      ctx.restore();
    }
    function burst(pos,start,ink){
      const k=phase(start,490);
      if(!k||k===1)return;
      circle(pos,unit*.225*(.4+k),1-k,ink);
      for(let j=0;j<15;j++){
        const a=TAU*j/15+start;
        const r=unit*(.11+.08*Math.sin(j*235)**2)*Math.sqrt(k);
        const at=u=>point(pos.x+r*Math.cos(a)*u,pos.y+r*Math.sin(a)*u+unit*.074*k*k);
        line(at(k*.6+.4),at(1),unit*.006*(1-k),j%2?ink:'#fff2ae');
      }
    }
    function ward(pos,k,ink){
      if(!k||k===1)return;
      const r=unit*(.04+.095*smooth(k*3));
      ctx.save();ctx.translate(pos.x,pos.y);ctx.globalAlpha=Math.sin(k*Math.PI);
      ctx.strokeStyle=ink;ctx.lineWidth=unit*.005;
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
      ctx.fillStyle=ink+'35';ctx.fill();ctx.rotate(k*1.6);
      for(let i=0;i<8;i++){
        ctx.rotate(TAU/8);
        line(point(0,r),point(.12*r,r*.82),unit*.006,'#fff5c3');
      }
      ctx.restore();
    }
    // The weapon is drawn in its own coordinates, hilt to point.
    // Pivot above the chosen square and let the tip meet the ground at full reach.
    function sever(when,heavy,mirror=false){
      const rise=phase(when-725,404),hit=phase(when-370,370),end=phase(when,420);
      if(rise<=0||end>=1)return;
      const right=mirror?-1:1;
      const angle=heavy?.96:1.17;
      const length=Math.min(unit*(heavy?.68:.51),Math.max(unit*.44,target.feet.y*.86));
      const finish=target.feet;
      const tilt=target.y<.38*H?.32:angle;
      const handed=target.x>W*.84||target.x<W*.16?(target.x>W/2?1:-1):right;
      const pivot=point(finish.x-handed*length*Math.cos(tilt),finish.y-length*Math.sin(tilt));
      const arc=1.54,theta=tilt-arc*(1-hit*hit);
      ctx.save();
      ctx.translate(pivot.x,pivot.y);
      ctx.scale(handed*length,length);
      ctx.globalAlpha=smooth(rise)*(1-end);
      // Sweep a fading fan behind the leading edge.
      const trail=heavy?'#69fbff':'#ffa530';
      if(hit>0){
        for(let i=0;i<28;i++){
          const a=theta-(i+1)*hit*.036;
          ctx.globalAlpha=(1-i/28)*.65*(1-end);
          const inner=point(Math.cos(a)*.25,Math.sin(a)*.25);
          const edge=point(Math.cos(a)*.99,Math.sin(a)*.99);
          line(inner,edge,.038,trail+'62');
          line(point(.99*Math.cos(a+.04),.99*Math.sin(a+.04)),edge,.008,'#fff9c3');
        }
      }
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=smooth(rise)*(1-end*end);
      ctx.rotate(theta);
      ctx.scale(.82+.18*smooth(rise),.65+.35*Math.cos((1-hit)*1.36));
      function surface(vertices,fill,edge){
        ctx.beginPath();
        for(const [x,y] of vertices)ctx.lineTo(x,y);
        ctx.closePath();ctx.fillStyle=fill;ctx.fill();
        if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.0033;ctx.stroke();}
      }
      if(heavy){
        ctx.shadowColor=trail;ctx.shadowBlur=unit*.03;
        surface([[.03,-.062],[.84,-.039],[1,0],[.84,.039],[.03,.062]],'#e9ffff','#fff');
        ctx.shadowBlur=0;
        const sheen=ctx.createLinearGradient(.05,0,.96,0);
        for(const [stop,ink] of [[0,'#164155'],[.2,'#276276'],[.4,'#a5ede8'],[.62,'#297d96'],[.91,'#8cdced'],[1,'#fff']])sheen.addColorStop(stop,ink);
        surface([[.055,-.048],[.833,-.032],[.986,0],[.055,0]],sheen);
        surface([[.055,.05],[.833,.03],[.986,0],[.055,0]],'#8eeeed');
        line(point(.06,0),point(.97,0),.006,'#fffede');
        for(let j=0;j<11;j++){
          const x=.33+j*.038;
          surface([[x,0],[x+.016,-.011],[x+.026,0],[x+.016,.011]],'#e5feff','#b88c46');
        }
        for(const y of [-1,1])for(let j=0;j<5;j++){
          const x=.088+j*.046;
          line(point(x,0),point(x-.04,.031*y),.004,'#ffe69b');
        }
      }else{
        line(point(-.18,0),point(.94,0),.045,'#733321');
        line(point(-.18,-.009),point(.96,-.009),.012,'#ffe292');
        surface([[.49,0],[.62,-.078],[.55,-.16],[.80,-.10],[1,0],[.82,.10],[.56,.13],[.66,.06],[.49,.035]],'#bd4e20','#ffda77');
        surface([[.56,.13],[.8,.055],[1,0],[.82,.1]],'#fff5bb');
        surface([[.79,0],[.72,-.18],[.88,-.095],[1,0]],'#ffe09c','#fff5bd');
      }
      line(point(-.2,0),point(.035,0),.047,'#a76f39');
      for(let j=0;j<5;j++)line(point(-.19+j*.042,-.02),point(-.17+j*.042,.02),.011,'#ffd479');
      surface([[-.02,0],[.06,-.15],[.13,-.15],[.065,-.034],[.12,0],[.065,.034],[.13,.15],[.06,.15]],'#b07631','#ffec8d');
      surface([[0,0],[.05,-.036],[.11,0],[.05,.036]],trail,'#fffacd');
      ctx.restore();
      burst(finish,when-16,trail);
      if(end>0){
        const wave=Math.sqrt(end);
        ctx.save();ctx.translate(finish.x,finish.y);
        ctx.scale(1,.34);
        ctx.globalAlpha=1-end;
        ctx.strokeStyle=trail;ctx.lineWidth=unit*.018*(1-end);
        ctx.beginPath();ctx.arc(0,0,unit*.34*wave,0,TAU);ctx.stroke();ctx.restore();
        for(let j=0;j<20;j++){
          const drift=Math.cos(j*1.71);
          const x=finish.x+unit*drift*end*.38;
          const y=finish.y+unit*(.92*end*end-(.62+.4*Math.sin(j*12)**2)*end);
          circle(point(x,y),unit*(.012+.018*Math.abs(drift)),1-end,trail);
        }
      }
    }
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    burst(p,0,color);burst(p,2640,color);
    const src=point(art.x+art.size*.19,art.y+art.size*.08);
    // A light column rises from the vacated tile and collapses back onto it.
    for(const [start,back] of [[0,false],[2400,true]]){
      const a=phase(start,635);
      if(a<=0||a>=1)continue;
      ctx.save();
      ctx.globalAlpha=Math.sin(a*Math.PI);
      const y=back?mix(0,p.y,a):mix(p.y,0,a);
      const gradient=ctx.createLinearGradient(0,0,0,p.y+12);
      gradient.addColorStop(0,color+'00');gradient.addColorStop(1,color);
      const r=unit*(.15-.11*a);
      for(let j=-3;j<=3;j++){
        const x=p.x+j*r*.29;
        line(point(x,y),point(x,p.y),Math.max(2,r*(4-Math.abs(j))*.085),gradient);
      }
      circle(p,r*1.7,Math.sin(a*Math.PI),color,.24);
      ctx.restore();
    }
    // Wind sweeps embers from the invocation toward the enemy.
    for(let i=0;i<62;i++){
      const k=((t+173*i)%2220)/2220;
      const v=point((k*1.2-.1)*W,H*((i*13%41)/41+.12*Math.sin(i*7+k*4)-.11*k));
      const light=unit*(.002+.002*Math.cos(i*17)**2);
      circle(v,light*3,.84*Math.sin(k*Math.PI),i%3?color:'#ffce81');
    }
    if(id==='shen'){
      // Blades each follow their own quadratic path. The tangent points the tip at impact.
      for(let i=0;i<31;i++){
        const start=710+i*38;
        const k=phase(start,534);
        if(i%4===0)burst(target,start+500,color);
        if(!k||k===1)continue;
        const x=src.x+Math.cos(i*2.4)*unit*.20,y=src.y+Math.sin(i*2.4)*unit*.25;
        const cx=(x+target.x)*.5+Math.cos(i*3.1)*unit*.31,cy=(i%4)*H*.08-H*.07;
        const endX=target.x+Math.sin(i*5)*unit*.055,endY=target.y+Math.cos(i*3)*unit*.042;
        const q=k*k,u=1-q;
        const X=u*u*x+2*q*u*cx+q*q*endX,Y=u*u*y+2*q*u*cy+q*q*endY;
        const dir=Math.atan2(u*(cy-y)+q*(endY-cy),u*(cx-x)+q*(endX-cx));
        ctx.save();ctx.translate(X,Y);ctx.rotate(dir);ctx.scale(unit/410,unit/410);
        const size=34+12*(i%3);
        line(point(-size*1.65,0),point(0,0),7,'#28cace40');
        ctx.globalCompositeOperation='source-over';
        ctx.shadowColor='#6cfcff';ctx.shadowBlur=7;
        ctx.beginPath();
        ctx.moveTo(-size,-3.3);ctx.lineTo(-8,-2.1);ctx.lineTo(4,0);ctx.lineTo(-8,2.1);ctx.lineTo(-size,3.3);
        ctx.fillStyle='#53dede';ctx.fill();ctx.strokeStyle='#eaffff';ctx.lineWidth=1.1;ctx.stroke();
        line(point(-size,0),point(4,0),1.3,'#ffffff');
        ctx.shadowBlur=0;
        line(point(-size-12,0),point(-size,0),2.6,'#a86428');
        for(const sign of [-1,1])line(point(-size-1,0),point(-size+4,sign*7),2.8,'#ffce71');
        circle(point(-size-12,0),3,.89,'#ffbd31');
        ctx.restore();
      }
      sever(2215,true);
    }else if(id==='zi'){
      for(let i=0;i<3;i++){
        const start=1140+417*i,k=phase(start,376);
        const drum=point(art.x+art.size*(.15+.13*i),art.y+art.size*(.33-.04*i));
        burst(drum,start-110,'#f8d777');
        const peak=phase(start-140,370);
        if(peak>0&&peak<1){
          ctx.save();ctx.translate(drum.x,drum.y);ctx.rotate(-.32);ctx.scale(1,.39);
          ctx.globalAlpha=1-peak;ctx.lineWidth=unit*.009;
          ctx.strokeStyle=color;ctx.beginPath();ctx.arc(0,0,unit*.34*Math.sqrt(peak),0,TAU);ctx.stroke();ctx.restore();
        }
        burst(target,start+110,color);
        if(!k||k===1)continue;
        let last=point(target.x+unit*.21*(i-1),0);
        const tick=Math.floor(k*6);
        for(let j=1;j<=36;j++){
          const u=j/36;
          if(u>k*3)break;
          const pt=point(target.x+unit*.21*(i-1)*(1-u)+unit*(.042*Math.sin(j*53+tick*73)+.041*Math.cos(j+tick))*Math.sin(u*Math.PI),target.y*u);
          line(last,pt,unit*.06*(1-k),'#7845ef33');
          line(last,pt,unit*.021*(1-k),'#a363ff99');
          line(last,pt,unit*.006*(1-k),'#f8efff');
          if(j%4===1){
            let fork=pt;
            for(let z=0;z<7;z++){
              const tip=point(fork.x+Math.cos(j)*unit*.035+Math.sin(j+z*5)*unit*.022,fork.y+unit*.018);
              line(fork,tip,unit*.004*(7-z)/7,color);
              fork=tip;
            }
          }
          last=pt;
        }
      }
    }else if(id==='ye'){
      for(let i=0;i<3;i++)sever(1000+i*380,false,i===1);
      for(const a of allies)ward(a,phase(1740,1020),'#ffb345');
    }else{
      // Match the gems in the hands, clockwise from the top of the five-point star.
      const stone=['#2adeff','#ff5355','#fff5ee','#45ff89','#ffd132'];
      const size=art.size;
      const gems=[[.837,.346],[.916,.402],[.868,.489],[.777,.504],[.792,.429]];
      function trail(at,k,ink,r){
        for(let m=0;m<10;m++){
          const a=at(k-m*.022),b=at(k-(m+1)*.022);
          line(a,b,unit*.012*(1-m/10),ink+'80');
          line(a,b,unit*.004*(1-m/10),'#fffdcc');
        }
        circle(at(k),unit*r,.78,ink);
      }
      for(let j=0;j<5;j++){
        const start=launch(j), k=phase(start,flight), ink=stone[j];
        burst(target,start+flight,ink);
        if(!k||k===1)continue;
        const angle=TAU*j/5-Math.PI/2;
        const origin=point(art.x+(gems[j][0]-.5)*size,art.y+(gems[j][1]-.5)*size);
        const path=u=>{
          const v=smooth(u);
          return point(mix(origin.x,target.x,v),mix(origin.y,target.y,v)-unit*(.12+.045*j)*Math.sin(Math.PI*v));
        };
        trail(path,k,ink,.082);
        const pos=path(k);
        ctx.save();ctx.globalCompositeOperation='source-over';
        ctx.translate(pos.x,pos.y);ctx.rotate(angle+4*k);
        const sizeFactor=size/560*(1+.56*Math.sin(Math.PI*k));
        ctx.scale(sizeFactor,sizeFactor);
        ctx.fillStyle=ink;ctx.strokeStyle='#fffcd4';ctx.lineWidth=1.8;
        ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(14,-9);ctx.lineTo(16,6);ctx.lineTo(4,18);ctx.lineTo(-13,10);ctx.lineTo(-17,-5);ctx.closePath();
        ctx.fill();ctx.stroke();
        ctx.fillStyle='#fffcd4ce';ctx.beginPath();ctx.moveTo(-17,-5);ctx.lineTo(0,-17);ctx.lineTo(14,-9);ctx.lineTo(-5,3);ctx.fill();
        ctx.fillStyle='#12275160';ctx.beginPath();ctx.moveTo(-13,10);ctx.lineTo(4,18);ctx.lineTo(16,6);ctx.lineTo(-5,3);ctx.fill();
        ctx.restore();
      }
      // All five hits precede the healing wave. Only living allies receive it.
      for(const [i,a] of allies.entries()){
        const start=launch(4)+flight+30+i*40;
        const k=phase(start,440);
        if(k&&k<1){
          const back=u=>{
            const v=smooth(u);
            return point(mix(target.x,a.x,v),mix(target.y,a.y,v)-unit*(.14+.05*i)*Math.sin(v*Math.PI));
          };
          trail(back,k,color,.056);
        }
        burst(a,start+440,color);
        ward(a,phase(start+390,580),'#6af5be');
        for(let l=0;l<7;l++){
          const r=phase(start+402+l*23,418);
          circle(point(a.x+Math.sin(l*6.8)*unit*.096,a.y+unit*(.06-.21*r)),unit*.026,Math.sin(r*Math.PI),stone[l%5]);
        }
      }
    }
    ctx.restore();
  }
  async function show(scene,actor,team,enemy){
    const id=actor.id,theme=themes[id];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previous=actor.fig.style.visibility;
    const stage=make(scene,'div','divine-stage');
    const backing='divine-'+id;
    if(!still)Sound.prepare?.([backing,...theme.sounds]);
    stage.setAttribute('aria-hidden','true');
    try{
      const painting=await illustration(id);
      if(!scene.isConnected)return;
      stage.style.setProperty('--deity',theme.color);
      stage.append(painting);
      const tag=make(stage,'div','divine-legend');
      const [name,skill]=theme.name.split(' · ');
      make(tag,'b','divine-call').textContent=name;
      make(tag,'span','divine-verse').textContent=skill;
      const canvas=make(stage,'canvas','divine-fx');
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      const width=stage.clientWidth,height=stage.clientHeight;
      const dpr=Math.min(2,devicePixelRatio);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.scale(dpr,dpr);
      // 隊員以圖條的腳點為準，敵人另扣除等比縮放產生的留白。
      const center=({fig})=>{
        const img=fig.querySelector('img')||fig;
        const painted=img.naturalWidth?Math.min(fig.offsetHeight,fig.offsetWidth*img.naturalHeight/img.naturalWidth):fig.offsetHeight;
        const rect=scene.getBoundingClientRect();
        return {x:rect.left+fig.offsetLeft,y:rect.top+fig.offsetTop-painted*.43};
      };
      const origin=center(actor),end=center(enemy),targets=team.filter(a=>a.hp>0).map(center);
      end.feet={x:end.x,y:scene.getBoundingClientRect().top+enemy.fig.offsetTop};
      const tall=width<height*.9;
      const below=tall&&end.y<height*.52;
      const available=below ? height-end.feet.y : end.y;
      const size=tall?Math.min(width*1.03,Math.max(height*.40,available*.98)):Math.min(width*.68,height);
      const x=tall?width*.45:Math.min(width*.34,size*.54+width*.08);
      const y=tall?(below?height-size*.52:size*.52):height*.505;
      if(below)tag.classList.add('north');
      const art={x,y,size};
      painting.style.width=painting.style.height=size+'px';
      painting.style.left=x-size/2+'px';
      painting.style.top=y-size/2+'px';
      if(end.y>height*.60)tag.classList.add('high');
      const sounds=id==='su'?[0,launch(0),...[0,1,2,3,4].map(i=>launch(i)+flight),2050,2340]:
        id==='ye'?[0,1000,1380,1760]:id==='shen'?[0,715,1760,2215]:[0,1140,1557,1974];
      let cue=0;
      function frame(t){
        const rise=smooth((t-50)/490),fall=smooth((t-2260)/585);
        stage.style.opacity=String(Math.min(smooth(t/195),1-smooth((t-2680)/360)));
        // Reveal the unwarped painting through a slanted aperture of light.
        const edge=145*rise-40;
        painting.style.clipPath='polygon(0 0,'+(edge+35)+'% 0,'+edge+'% 100%,0 100%)';
        const overlap=end.x<x+size*.43 && end.y<y+size*.48;
        const impact=smooth((t-910)/420)*(1-smooth((t-2050)/290));
        painting.style.opacity=String(rise*(1-fall)*(1-(overlap?.69:.12)*impact)*(id==='su'?1-.82*smooth((t-1900)/390):1));
        tag.style.opacity=String(smooth((t-240)/260)*(1-smooth((t-2070)/480)));
        paintFX(ctx,id,theme.color,t,width,height,origin,end,targets,art);
        if(cue<sounds.length&&t>=sounds[cue]){
          if(t<2700)Sound.play(theme.sounds[cue]);
          while(cue<sounds.length&&t>=sounds[cue])cue++;
        }
      }
      scene.classList.add('invoking');
      actor.fig.style.visibility='hidden';
      if(still){frame(id==='shen'?2130:1670);await delay(950);return;}
      Sound.play(backing);
      const start=performance.now();
      await new Promise((resolve,reject)=>{
        function loop(now){
          const t=(now-start)*3040/2800;
          if(t>=3040||!stage.isConnected){resolve();return;}
          try{frame(t);requestAnimationFrame(loop);}catch(err){reject(err);}
        }
        requestAnimationFrame(loop);
      });
    }catch{
      // An unavailable optional visual must not deadlock a battle.
      Sound.play(theme.sounds[1]);
      stage.style.opacity=1;
      const fallback=make(stage,'strong','divine-fallback');
      fallback.textContent=theme.name;
      await delay(800);
    }finally{
      scene.classList.remove('invoking');
      actor.fig.style.visibility=previous;
      stage.remove();
    }
  }
  async function preview(id,slots){
    const root=make(document.body,'div','divine-preview');
    const title=make(root,'strong','divine-name');
    title.textContent=themes[id].name;
    const scene=make(root,'div','divine-board');
    const {place}=Formation;
    for(const side of [false,true])for(let n=0;n<9;n++){
      place(make(scene,'i',side?'duel-slot rival':'duel-slot'),n,side);
    }
    function pawn(name,n){
      const rival=name==='king';
      const fig=make(scene,rival?'img':'div','duel-actor');
      fig.dataset.role=name;
      if(rival){
        fig.src='art/b-king.webp';
        fig.alt='';
      }else{
        fig.dataset.pose=name===id?'ready':'idle';
        make(fig,'span','bt-poses');
      }
      place(fig,n,rival);
      return {id:name,fig,hp:1};
    }
    const team=Object.keys(themes).map(key=>pawn(key,slots[key]));
    const enemy=pawn('king',4);
    try{
      await delay(450);
      await show(scene,team.find(a=>a.id===id),team,enemy);
      await delay(560);
    }finally{root.remove();}
  }
  window.Divine=Object.freeze({show,preview});
})();
