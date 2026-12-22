// 隊員和神影都以腳下位置為準。每張圖條的六格依次是現身、蓄勢、起手、進身、發招、收勢。
(() => {
  'use strict';
  // 原有音檔依製作順序命名，按實際音色對應劍鳴、銅鑼、雷鼓與五音。
  const score={shen:'divine-shen',ye:'divine-zi',zi:'divine-su',su:'divine-ye'};
  const themes={
    shen:{name:'劍神',title:'萬劍歸潮',ink:'#f7f3cb',impact:2040,keys:[0,580,770,965,1090,2250],sounds:[[0,'draw'],[900,'slash1'],[1760,'slash3']]},
    ye:{name:'武神',title:'鎮岳破軍',ink:'#ffd48e',impact:1620,keys:[0,570,850,1350,1550,2180],sounds:[[170,'guard'],[960,'twins'],[1620,'earth']]},
    zi:{name:'雷神',title:'九霄鳴鼓',ink:'#d9d6f4',impact:1800,keys:[0,600,910,1120,1270,2070],sounds:[[180,'seal'],[1040,'stone'],[1800,'thunder']]},
    su:{name:'女媧',title:'五色補天',ink:'#ddf8d6',impact:1720,keys:[0,550,760,935,1140,1850],sounds:[[25,'jade'],[840,'water'],[1840,'heal']]}
  };
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=n=>{const v=clamp(n);return v*v*(3-2*v)};
  const mix=(a,b,k)=>a+(b-a)*k;
  const tau=Math.PI*2;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function make(parent,tag,cls){
    const node=document.createElement(tag);
    node.className=cls;
    parent.append(node);
    return node;
  }
  const cache=new Map();
  function sheet(id){
    if(cache.has(id))return cache.get(id);
    const picture=new Image();
    picture.src='art/spirit-'+id+'.webp';
    const decoded=picture.decode().then(()=>picture).catch(()=>{cache.delete(id);return null});
    cache.set(id,decoded);
    return decoded;
  }
  // 開選單時先解碼，慢速或缺圖也會完成該次攻擊。
  function prepare(id){
    sheet(id);
    Sound.prepare?.([score[id],...themes[id].sounds.map(s=>s[1])]);
  }
  const frames=6;
  function draw(ctx,layout,id,atlas,t){
    const {w,h,foe,origin,allies}=layout;
    const {ink,impact,keys}=themes[id];
    const phase=(a,b)=>clamp((t-a)/(b-a));
    const fade=(a,b)=>1-ease(phase(a,b));
    const u=Math.min(w*.32,h*.57);
    const scale=Math.max(.78,u/145);
    const vector=(x,y)=>({x,y});
    const between=(a,b,k)=>vector(mix(a.x,b.x,k),mix(a.y,b.y,k));
    const opacity=(v,paint)=>{
      if(v<=0)return;
      ctx.save();ctx.globalAlpha*=v;paint();ctx.restore();
    };
    function stroke(points,color,width=1){
      ctx.beginPath();
      for(const {x,y} of points)ctx.lineTo(x,y);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function polygon(points,color){
      ctx.beginPath();
      for(const [x,y] of points)ctx.lineTo(x,y);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    function oval(x,y,rx,ry,color,border=0){
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);
      if(border){ctx.strokeStyle=color;ctx.lineWidth=border;ctx.stroke()}
      else{ctx.fillStyle=color;ctx.fill()}
    }
    // 角色腳下的兩圈粉筆紋，收勢時沿原路熄滅。
    function ring(at,k){
      opacity(Math.sin(k*Math.PI),()=>{
        const r=u*(.14+k*.24);
        for(const m of [1,.88])oval(at.x,at.y,r*m,r*.34*m,ink,scale);
        for(let i=0;i<28;i++){
          const a=tau*i/28;
          const y=at.y+r*.32*Math.sin(a)-u*.65*((k+i*.31)%1);
          ctx.fillStyle=ink;ctx.fillRect(at.x+r*.76*Math.cos(a),y,scale,scale*2.6);
        }
      });
    }
    // 以實際敵人格位置調整向前的步幅，保留施術者的前後排關係。
    const advance=ease(phase(240,770))*fade(2240,2680);
    const lean=ease(phase(915,1120))*fade(2100,2300);
    const x=mix(origin.x,Math.min(foe.x-u*.54,w*.436+u*.095*lean),advance);
    const y=mix(origin.y,Math.max(u*1.01,Math.min(h*.92,origin.y+(foe.foot-origin.y)*.25)),advance);
    const hand=vector(x+u*.24,y-u*.58);
    const ground=vector(foe.x,foe.foot);
    const hit=vector(foe.x,foe.y);
    // 後退半步讓出施法位置，僅調整畫面，不改任一格位。
    const spacing=ease(phase(100,560))*fade(2250,2650);
    for(const m of allies){
      if(m.fig===origin.fig)continue;
      const dx=(w*.022-.43*m.x)*spacing;
      m.fig.style.translate=dx+'px 0';
      m.px=m.x+dx;
    }
    const light='#fffad7',dark='#211d2e';
    function sparks(at,when,color,size=1){
      const k=phase(when,when+345);
      if(!k||k===1)return;
      opacity((1-k)**.65,()=>{
        for(let i=0;i<14;i++){
          const a=i*2.4;
          const radius=u*size*(.22+.055*(i%5))*Math.sqrt(k);
          const from=vector(at.x+Math.cos(a)*radius,at.y+Math.sin(a)*radius*.8);
          stroke([between(at,from,.54+k*.36),from],i%2?color:light,scale*(1.9-k));
        }
      });
    }
    ring(origin,phase(0,700));
    if(id==='su'&&t>1750)for(const member of allies)ring(vector(member.px??x,member.y),phase(1750,2550));
    const reveal=ease(phase(210,545))*fade(2340,2660);
    if(atlas&&reveal>0){
      let n=keys.filter(start=>start<=t).length-1;
      if(id==='zi'&&t>=1450&&t<1740)n=3;
      const box=atlas.width/frames,dim=u*box/atlas.height;
      oval(x,y,u*.255,u*.052,'#18141d88');
      // 每格保留原始長寬比，以交錯掃線顯形，不拉伸原畫。
      ctx.save();
      if(reveal<1){
        ctx.beginPath();
        for(let row=0;row<u;row+=2){
          if(((row*17)%101)/101<=reveal)ctx.rect(x-dim/2,y-u+row,dim,2.05);
        }
        ctx.clip();
      }
      ctx.drawImage(atlas,n*box,0,box,atlas.height,x-dim/2,y-u,dim,u);
      ctx.restore();
    }
    // 劍脊、護手與劍穗分開畫。劍雨從陣外斜穿，最後一劍指向敵人。
    function sword(at,angle,L){
      ctx.save();ctx.translate(at.x,at.y);ctx.rotate(angle);ctx.scale(L,L);
      polygon([[0,0],[-.13,-.052],[-.83,-.048],[-.83,.048],[-.13,.052]],dark);
      polygon([[0,0],[-.14,-.034],[-.81,-.031],[-.81,0]],'#fffce9');
      polygon([[0,0],[-.81,0],[-.81,.031],[-.14,.034]],'#b0c9ca');
      ctx.fillStyle='#59371e';ctx.fillRect(-1,-.035,.19,.07);
      polygon([[-.805,0],[-.765,-.119],[-.861,-.067],[-.861,.067],[-.765,.119]],'#e7b556');
      oval(-1,0,.04,.04,'#ffdc85');
      stroke([vector(-1,0),vector(-1.11,.032),vector(-1.21,-.012)],'#b63726',.025);
      ctx.restore();
    }
    if(id==='shen'){
      for(let i=0;i<24;i++){
        const start=710+i*48;
        const k=phase(start,start+525);
        if(!k||k===1)continue;
        const lane=((i*5)%8-3.5)*.123;
        const m=vector(foe.x+w*lane*.6,foe.y+h*lane);
        const dir=vector(w*.61,h*.6);
        const a=vector(m.x-dir.x*.65,m.y-dir.y*.65);
        const b=vector(m.x+dir.x*.35,m.y+dir.y*.35);
        const tip=between(a,b,k);
        const angle=Math.atan2(dir.y,dir.x);
        opacity(Math.min(1,k*5,(1-k)*7),()=>{
          stroke([between(a,b,Math.max(k-.28,0)),tip],'#fcf9da88',scale);
          sword(tip,angle,u*(.25+(i%3)*.066));
        });
      }
      const k=phase(1630,impact);
      const a=vector(foe.x-u*1.04,foe.y-u*.86);
      const tip=between(a,hit,k*k);
      opacity(ease(k*4)*fade(impact,impact+160),()=>{
        stroke([a,tip],'#ffeec19e',u*.07);
        sword(tip,Math.atan2(hit.y-a.y,hit.x-a.x),u*.88);
      });
      sparks(hit,impact,ink,1.36);
    }
    if(id==='ye'){
      // 刀氣由刀柄向前劈出，裂痕沿地面延展。
      const k=phase(1130,1620),r=u*.72;
      opacity(ease(k*4)*fade(1610,1780),()=>{
        ctx.save();
        ctx.translate(x,y-u*.38);
        ctx.beginPath();
        const a=-2.05+k*k*2.54;
        ctx.arc(0,0,r,a-1.38,a);
        ctx.arc(0,0,r*.925,a,a-1.38,true);
        ctx.fillStyle='#ffedafba';ctx.fill();
        ctx.restore();
      });
      const wave=phase(1490,impact);
      const edge=between(vector(x,y),ground,wave);
      opacity(wave*fade(1690,2030),()=>{
        for(const sign of [-1,1]){
          const cracks=[vector(x,y)];
          for(let j=1;j<=15;j++){
            const a=between(vector(x,y),edge,j/15);
            a.y+=u*.016*sign*(j%3+(j%2)*1.8);
            cracks.push(a);
          }
          stroke(cracks,'#2f201b',5*scale);stroke(cracks,'#ecba66',1.7*scale);
        }
      });
      const f=phase(impact,2210);
      if(f>0&&f<1)for(let i=0;i<17;i++){
        const ox=Math.sin(i*8.4)*u*f*.59;
        const oy=u*(.3+(i%5)*.1)*4*f*(1-f);
        ctx.save();ctx.translate(ground.x+ox,ground.y-oy);ctx.rotate(f*i);
        const b=u*(.018+i%3*.014)*(1-f*.76);
        polygon([[-b,b],[-b*.7,-b],[b,-b*.4],[b,b]],'#55443a');
        polygon([[-b,b],[-b*.7,-b],[b,-b*.4]],'#cb9b67');
        ctx.restore();
      }
      sparks(hit,impact,ink,1.25);
    }
    if(id==='zi'){
      const bolt=(a,b,branch,seed)=>{
        const pts=[a];
        for(let j=1;j<11;j++){
          const p=between(a,b,j/11);
          p.x+=u*Math.sin(2.69*j+seed*41.1)*(branch?.037:.082);
          pts.push(p);
        }
        pts.push(b);
        const width=scale*(branch?.5:1);
        stroke(pts,'#675482',width*6);
        stroke(pts,'#c2c7ef',width*3.6);
        stroke(pts,'#fffff6',width*1.7);
        if(!branch)for(const j of [3,6]){
          const p=pts[j];
          bolt(p,vector(p.x+(j===3?.26:-.21)*u,p.y+.25*u),true,seed+j);
        }
      };
      for(const [i,start] of [1040,1420,1800].entries()){
        const k=phase(start-45,start+290);
        if(k<=0||k>=1)continue;
        opacity(1-k,()=>{
          oval(hand.x,hand.y+u*.13,u*k*.33,u*k*.27,ink,scale);
          const from=vector(foe.x+u*(i-1)*.4,-.12*h);
          bolt(from,hit,false,i*8+Math.floor(k*4));
          if(i===2)bolt(vector(foe.x+u*.07,-.08*h),ground,false,17);
        });
        sparks(hit,start,ink,.84);
      }
    }
    if(id==='su'){
      const stones=['#23a07f','#c24b35','#f2b636','#e2e3dd','#4a5481'];
      stones.forEach((color,i)=>{
        const launch=815+i*155;
        const k=phase(launch,launch+285);
        const turn=t*.003+i*tau/5;
        const a=vector(x+u*(.08+Math.cos(turn)*.29),y-u*(.91+.14*Math.sin(turn)));
        const b=between(a,hit,k);
        b.y-=u*.27*Math.sin(k*Math.PI);
        opacity(ease(phase(450+i*46,650+i*46))*fade(launch+285,launch+388),()=>{
          ctx.save();ctx.translate(b.x,b.y);ctx.rotate(turn);
          const r=u*.069;ctx.scale(r,r);
          polygon([[-1,.2],[-.48,-.9],[.42,-1],[1,.06],[.53,.89],[-.49,.86]],'#f5e1a2');
          polygon([[-.84,.17],[-.41,-.76],[.35,-.84],[.83,.05],[.42,.73],[-.4,.72]],color);
          polygon([[-.84,.17],[-.41,-.76],[.35,-.84],[.09,-.09]],'#fffff899');
          polygon([[-.84,.17],[.09,-.09],[.42,.73],[-.4,.72]],'#0c122b66');
          ctx.restore();
        });
        sparks(hit,launch+285,color,.68);
        const f=phase(1730+i*38,2310+i*38);
        if(f>0&&f<1)for(const m of allies){
          const a=i*tau/5+f*1.8;
          const px=(m.px??x)+Math.cos(a)*u*.164,py=(m.px?m.y:y)-u*(.06+.46*f);
          opacity(Math.sin(f*Math.PI),()=>{
            ctx.save();ctx.translate(px,py);ctx.rotate(a);
            ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-.05*u,-.045*u,0,-.11*u);
            ctx.quadraticCurveTo(.045*u,-.045*u,0,0);
            ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=light;ctx.lineWidth=scale*.75;ctx.stroke();ctx.restore();
          });
        }
      });
    }
  }
  function measure(scene,actor,team,enemy){
    const point=({fig})=>({fig,x:fig.offsetLeft,y:fig.offsetTop});
    const fig=enemy.fig,img=fig.querySelector('img')||fig;
    const painted=img.naturalWidth?Math.min(fig.offsetHeight,fig.offsetWidth*img.naturalHeight/img.naturalWidth):fig.offsetHeight;
    return {w:scene.clientWidth,h:scene.clientHeight,origin:point(actor),
      allies:team.filter(a=>a.hp).map(point),
      foe:{x:fig.offsetLeft,y:fig.offsetTop-painted*.43,foot:fig.offsetTop}};
  }
  async function show(scene,actor,team,enemy,resolveHit=()=>{}){
    const id=actor.id,theme=themes[id],previous=actor.fig.style.visibility;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage=make(scene,'div','divine-stage');
    stage.setAttribute('aria-hidden','true');
    stage.dataset.spirit=id;
    let hit=false;
    try{
      const atlas=await Promise.race([sheet(id),delay(2100)]);
      if(!scene.isConnected)return;
      const ctx=make(stage,'canvas','divine-fx').getContext('2d');
      if(!ctx)throw Error('canvas');
      const legend=make(stage,'strong','divine-legend');
      make(legend,'b','divine-call').textContent=theme.name;
      make(legend,'span','divine-verse').textContent=theme.title;
      let layout,cue=0;
      function frame(t){
        // 直橫轉向時重算繪圖比例與地面座標。
        if(layout?.w!==scene.clientWidth||layout?.h!==scene.clientHeight){
          layout=measure(scene,actor,team,enemy);
          const dpr=Math.min(2,devicePixelRatio||1);
          ctx.canvas.width=Math.round(layout.w*dpr);ctx.canvas.height=Math.round(layout.h*dpr);
          ctx.setTransform(dpr,0,0,dpr,0,0);
        }
        actor.fig.style.visibility=atlas&&t>=210&&t<2640?'hidden':previous;
        ctx.clearRect(0,0,layout.w,layout.h);
        ctx.imageSmoothingEnabled=true;
        draw(ctx,layout,id,atlas,t);
        if(!hit&&t>=theme.impact){
          hit=true;
          resolveHit();
        }
        if(!still)while(cue<theme.sounds.length&&theme.sounds[cue][0]<=t){
          if(t-theme.sounds[cue][0]<210)Sound.play(theme.sounds[cue][1]);
          cue++;
        }
      }
      scene.classList.add('invoking');
      if(still){
        frame(theme.impact);await delay(810);return;
      }
      Sound.play(score[id]);
      const start=performance.now();
      await new Promise((resolve,reject)=>{
        function tick(now){
          if(!stage.isConnected)return resolve();
          const t=Math.max(0,now-start);
          try{
            frame(Math.min(t,2720));
            if(t<2720)requestAnimationFrame(tick);else resolve();
          }catch(error){reject(error)}
        }
        requestAnimationFrame(tick);
      });
    }catch{
      // 少數不支援 Canvas 的瀏覽器仍由戰鬥邏輯結算一次。
      if(!hit&&scene.isConnected){
        make(stage,'strong','divine-fallback').textContent=theme.name;
        await delay(480);
      }
    }finally{
      for(const m of team)m.fig.style.removeProperty('translate');
      scene.classList.remove('invoking');
      actor.fig.style.visibility=previous;
      stage.remove();
    }
  }
  async function preview(id,slots){
    const root=make(document.body,'div','divine-preview');
    const title=make(root,'strong','divine-name');
    title.textContent=themes[id].name;prepare(id);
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
  window.Divine=Object.freeze({show,preview,prepare});
})();
