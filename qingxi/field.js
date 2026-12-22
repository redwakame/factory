// Scene coordinates are in the 1672 × 941 painted world.
// Each stop has a nameplate and a separate reachable point on the path.
(() => {
  'use strict';
  const locations = {
    town: {
      sign:[180,275,232,448], inn:[448,168,482,418], zi:[703,207,590,425],
      su:[1137,246,1028,459], boat:[555,505,602,512], ye:[921,460,807,543],
      smith:[1505,274,1450,584], girl:[1528,540,1470,644],
      cat:[1315,417,1242,534], herb:[1070,647,988,633]
    },
    woods:{
      back:[192,697,248,662], chest:[283,421,357,533], shrine:[421,288,456,514], flower:[657,355,659,441],
      claw:[661,648,611,593], wolf:[906,376,808,515], fox:[1246,621,1143,641],
      cave:[1436,271,1293,448]
    }
  };
  const paths = {
    town:[[105,455,482],[235,421,456],[470,354,471],[795,234,611],[916,335,648],
      [1148,418,750],[1360,552,705],[1550,599,655]],
    woods:[[140,560,772],[410,430,809],[740,380,820],[1130,296,773],[1510,327,536]]
  };
  const $ = id => document.getElementById(id);
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  let state, onArrive, goal, buddies=[], trail=[], cast={}, places={}, lastStep=0;
  let disengaged=false, atCave=false;
  let zoom=1, dx=0, dy=0, pan=0, drag, lookingAt, centerX=0;
  const keys=new Set();
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const world=$('world'), marker=$('target');
  const active=()=>state && !$('map').hidden && $('dialogue').hidden && $('veil').hidden && $('battle').hidden;
  function ground(x,y) {
    const edges=paths[state.map];
    x=clamp(x,edges[0][0],edges[edges.length-1][0]);
    const i=edges.findIndex((p,k)=>k>0 && x<=p[0]);
    const a=edges[i-1], b=edges[i], t=(x-a[0])/(b[0]-a[0]);
    const at=k=>a[k]+t*(b[k]-a[k]);
    return {x,y:clamp(y,at(1),at(2))};
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // Fit the entire party on narrow phones, keeping foreground reactions visible.
  const spacing=()=>clamp(Math.floor(($('app').clientWidth/zoom-112)/15),12,21);
  // Foot positions relative to White Night at the cave mouth. Stagger the
  // rows so even the staff and a character's widest reaction have room.
  const caveMarks={shen:[-196,-6], zi:[-252,151], su:[-426,98], ye:[-354,-62]};
  function frameCave(w,h){
    const king=cast.cave;
    const boxes=[$('speakerBox'),$('portrait'),$('choices')].map(el=>el.getBoundingClientRect());
    // Reserve a normal full dialogue before the first line. A portrait or
    // choice appearing on a later line must not make the cast jump.
    const reserve=w>h && h<=520 ? 154 : w<=560 ? 300 : 250;
    const bottom=Math.min(h-reserve,...boxes.filter(box=>box.height).map(box=>box.top))-9;
    // Fit the entire group, including the wolf's full 215px frame, above
    // the dialogue. Keep the actors on the road even on tall phones.
    // 367 = back row (62) + height (154) + front row (151).
    // Keep the wolf's antlers (154 + 151) clear of the sound button.
    const clearTop=$('sound').getBoundingClientRect().bottom+4;
    const scale=Math.max(.05,Math.min(zoom,w/666,(bottom-12)/367,(bottom-clearTop)/305));
    const foot=Math.min(h*.46,bottom-151*scale);
    zoom=Math.max(zoom,(h-foot)/(941-king.y));
    const size=scale/zoom;
    centerX=king.x-198*size;
    dx=clamp(w/2-centerX*zoom,w-1672*zoom,0);
    dy=clamp(foot-king.y*zoom,h-941*zoom,0);
    const baseY=(foot-dy)/zoom;
    pose(king,king.x,baseY,size);
    if(king.fox){
      king.fox.hidden=!king.foxArrived;
      king.fox.style.left=(king.x-94*size)+'px';
      king.fox.style.top=(baseY+32*size)+'px';
      king.fox.style.width=(104*size)+'px';
    }
    for(const actor of buddies){
      const [x,y]=caveMarks[actor.id];
      pose(actor,king.x+x*size,baseY+y*size,size,1);
    }
  }
  function camera() {
    if (!buddies.length) return;
    const w=$('app').clientWidth,h=$('app').clientHeight;
    zoom=Math.max(w/1672,h/941,.52);
    if(cast.cave && (atCave || state.won==='king') && !$('dialogue').hidden){
      frameCave(w,h);
    } else {
      const xs=buddies.map(a=>a.x);
      if(lookingAt)xs.push(lookingAt.x);
      centerX=(Math.min(...xs)+Math.max(...xs))/2;
      if(lookingAt){
        const pad=Math.max(0,w/(2*zoom)-73);
        centerX=clamp(centerX,lookingAt.x-pad,lookingAt.x+pad);
      }
      dx=clamp(w/2-centerX*zoom+pan,w-1672*zoom,0);
      dy=clamp(h*.56-buddies[0].y*zoom,h-941*zoom,0);
      if(lookingAt){
        const top=$('speakerBox').getBoundingClientRect().top;
        dy=Math.max(h-941*zoom,Math.min(dy,top-6-lookingAt.y*zoom));
      }
    }
    world.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+zoom+')';
  }
  function layout() {
    camera();
    buddies.forEach((a,i)=>{
      if(i)Object.assign(a,trail[i*spacing()]);
      place(a);
    });
    camera();
    for(const el of $('spots').children)
      el.style.transform='translate(-50%,-100%) scale('+1/zoom+')';
  }
  function pose(actor,x,y,size,dir=actor.dir) {
    const style=actor.node.style;
    style.transform='translate('+(x-(actor.id==='cave'?108:77))+'px,'+(y-154)+'px) scale('+(dir*size)+','+size+')';
    style.zIndex=String(Math.round(y));
  }
  function place(actor,frame=1) {
    pose(actor,actor.x,actor.y,actor.walk?clamp(spacing()/20,.76,1):1);
    if(actor.walk && actor!==lookingAt) actor.node.style.backgroundPositionX=(frame*100/3)+'%';
  }
  function spawn(id,p,npc=false) {
    const node=document.createElement('div');
    node.className=(npc?'npc ':'hero ')+id;
    $('people').append(node);
    const actor={id,node,...p,dir:npc&&id==='ye'?-1:1,walk:!npc};
    place(actor);
    cast[id]=actor;
    return actor;
  }
  function stop() {
    goal=null;
    drag=null;
    marker.hidden=true;
    keys.clear();
    buddies.forEach(a=>place(a));
  }
  function show(s,callback) {
    stop();
    state=s;
    onArrive=callback;
    lookingAt=null;
    atCave=false;
    pan=0;
    const woods=s.map==='woods';
    world.classList.toggle('woods',woods);
    Nature.scene(s.map);
    $('people').replaceChildren();
    $('spots').replaceChildren();
    places={}; cast={};
    const p=ground(s.x,s.y);
    const side=p.x>900?-1:1;
    // Seed a short trail so newly joined companions never stack at the spawn.
    trail=Array.from({length:81},(_,i)=>ground(p.x+side*i*5,p.y+Math.sin(i*.07)*48));
    buddies=s.party.map((id,i)=>spawn(id,trail[i*spacing()]));
    if(!woods){
      if(!s.party.includes('zi')) spawn('zi',{x:703,y:363},true);
      if(!s.party.includes('su')) spawn('su',{x:1148,y:426},true);
      if(!s.party.includes('ye')) spawn('ye',{x:921,y:608},true);
    } else {
      if(s.stage<7){
        const wolf=spawn('wolf',{x:906,y:535},true);
        wolf.route=0;
        wolf.origin=p;
        wolf.stride=0;
      }
      if(s.stage!==6)disengaged=false;
      if(s.stage>=8) spawn('cave',{x:1436,y:433},true);
    }
    const stops={...locations[s.map]};
    if(!woods && s.flags.reward) stops.cat=[1415,568,1345,660];
    const props={chest:96,cat:82,fox:112,claw:115,flower:90,herb:85};
    for(const [id,[left,top,x,y]] of Object.entries(stops)){
      if(!Story.available(s,id) || id==='zi' && s.party.includes(id)) continue;
      const label=id==='su'&&s.party.includes(id)?'藥舖':id==='ye'&&s.party.includes(id)?'入山口':Story.names[id];
      places[id]={...ground(x,y),label,left,top};
      if(props[id]){
        const sprite=document.createElement('button');
        sprite.className='prop prop-'+id;
        sprite.tabIndex=-1;
        sprite.setAttribute('aria-label',label);
        sprite.style.left=left+'px';
        sprite.style.top=top+'px';
        sprite.style.width=props[id]+'px';
        const img=document.createElement('img');
        img.alt='';img.src=id==='chest' ? 'art/prop-chest'+(s.flags.chest?'-open':'')+'.svg' : 'art/prop-'+id+'.webp';
        if(id==='cat'){
          // Keep the hit area still, even as Nuomi bats at the butterfly.
          const cat=document.createElement('span'), butterfly=document.createElement('span');
          cat.className='nuomi';
          butterfly.className='flutter';
          const tail=img.cloneNode(),paw=img.cloneNode();
          tail.className='tail';paw.className='paw';img.className='body';
          cat.append(tail,img,paw);
          sprite.append(cat,butterfly);
        } else sprite.append(img);
        if(id==='claw'){
          const tracks=document.createElement('img');
          tracks.src='art/prop-tracks.webp';tracks.alt='';
          sprite.append(tracks);
        }
        if(id==='fox'&&cast.cave)cast.cave.fox=sprite;
        sprite.onclick=()=>go(id);
        $('people').append(sprite);
      }
      const btn=document.createElement('button'), span=document.createElement('span');
      btn.dataset.id=id;
      btn.style.left=left+'px'; btn.style.top=(id==='cat' ? top-20 : top)+'px';
      btn.className='spot'+(id===Story.quest(s).id?' focus':'');
      if(!s.flags.reward && (id==='girl' && (s.flags.cat || s.flags.sawCat&&!s.flags.askedCat)
          || id==='cat' && s.flags.askedCat))btn.classList.add('errand');
      span.textContent=label; btn.append(span);
      btn.onclick=()=>go(id);
      if(id==='wolf')cast.wolf.tag=btn;
      $('spots').append(btn);
    }
    layout();
  }
  function react(id,face='normal',enterFox=false) {
    if(enterFox && cast.cave?.fox && !cast.cave.foxArrived){
      cast.cave.foxArrived=true;
      if(!reducedMotion.matches)cast.cave.fox.animate?.([
        {translate:'36% -3%',opacity:0},{translate:'17% -28%',opacity:1},{translate:'0 0'}
      ],{duration:380,easing:'ease-out'});
    }
    if(lookingAt){
      lookingAt.node.style.removeProperty('background');
      lookingAt.node.classList.remove('reacting');
      place(lookingAt);
    }
    lookingAt=cast[id]||null;
    if(lookingAt && face!=='normal'){
      lookingAt.node.style.background='url(art/c-'+id+'-'+face+'.webp?v=river2) center bottom / contain no-repeat';
      lookingAt.node.classList.add('reacting');
    }
    camera();
  }
  function walk(p,id) {
    pan=0;
    $('guide').hidden=true;
    goal={...p,id};
    marker.style.left=p.x+'px';marker.style.top=p.y+'px';
    marker.hidden=false;
  }
  function go(id){
    if(!active() || !places[id]) return;
    Sound.play('select');
    walk(places[id],id);
  }
  // The wolf guards the path, never the shrine, the fox or the way back.
  const wolfPath=[{x:850,y:498},{x:1030,y:420},{x:1100,y:505},{x:937,y:546}];
  function patrol(dt){
    const wolf=cast.wolf;
    if(!wolf || drag)return;
    const leader=buddies[0], gap=distance(leader,wolf);
    const seeking=goal?.id==='wolf';
    // After retreat, only deliberate pursuit or leaving and returning can reengage.
    const travelled=distance(leader,wolf.origin);
    if(travelled>212)disengaged=false;
    const freeRoam=!goal?.id && travelled>12;
    wolf.chasing=state.stage===6 && (seeking || (freeRoam && !disengaged)) &&
      gap<(wolf.chasing?245:188);
    if((seeking || wolf.chasing) && gap<106){
      disengaged=state.stage===6;
      stop();
      onArrive('wolf');
      return;
    }
    const dest=wolf.chasing?leader:wolfPath[wolf.route];
    const remain=distance(wolf,dest);
    if(remain<=1){
      wolf.route=(wolf.route+1)%wolfPath.length;
      return;
    }
    const step=Math.min(remain,dt*(wolf.chasing?178:65));
    if(Math.abs(dest.x-wolf.x)>1)wolf.dir=dest.x>wolf.x?-1:1;
    wolf.x+=(dest.x-wolf.x)*step/remain;
    wolf.y+=(dest.y-wolf.y)*step/remain;
    wolf.stride+=step/7;
    place(wolf);
    wolf.node.style.translate=reducedMotion.matches?
      'none':'0 '+(-Math.abs(Math.sin(wolf.stride))*4)+'px';
    const spot=places.wolf;
    spot.x=spot.left=wolf.x;
    spot.y=wolf.y;
    spot.top=wolf.y-159;
    wolf.tag.style.left=spot.left+'px';
    wolf.tag.style.top=spot.top+'px';
    if(seeking){
      goal.x=wolf.x;goal.y=wolf.y;
      marker.style.left=goal.x+'px';marker.style.top=goal.y+'px';
    }
  }
  function move(dt,time) {
    const leader=buddies[0];
    const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
    const vx=pressed('arrowright','d')-pressed('arrowleft','a');
    const vy=pressed('arrowdown','s')-pressed('arrowup','w');
    if(vx || vy){
      pan=0; goal=null; marker.hidden=true; $('guide').hidden=true;
    }
    const dest=vx||vy?ground(leader.x+vx*30,leader.y+vy*26):goal;
    if(!dest) return;
    const remaining=distance(leader,dest);
    const step=Math.min(1,dt*350/Math.max(remaining,.01));
    // Interpolate the vertical offset relative to the next legal road surface.
    const next=ground(leader.x+(dest.x-leader.x)*step,leader.y+(dest.y-leader.y)*step);
    if(Math.abs(next.x-leader.x)>.1) leader.dir=Math.sign(next.x-leader.x);
    Object.assign(leader,next);
    state.x=leader.x; state.y=leader.y;
    const stride=5;
    while(distance(trail[0],next)>=stride){
      const a=trail[0], d=distance(a,next);
      trail.unshift({x:a.x+(next.x-a.x)*stride/d,y:a.y+(next.y-a.y)*stride/d});
      trail.length=81;
    }
    const frame=reducedMotion.matches?1:Math.floor(time/122)%4;
    buddies.forEach((a,i)=>{
      if(i){
        const p=trail[i*spacing()];
        if(Math.abs(p.x-a.x)>1) a.dir=Math.sign(p.x-a.x);
        Object.assign(a,p);
      }
      place(a,frame);
    });
    if(time-lastStep>310 && remaining>2){
      Sound.play(state.map==='town'?'step':'leaves'); lastStep=time;
    }
    camera();
    if(goal && distance(leader,goal)<2){
      const id=goal.id;
      stop();
      atCave=id==='cave';
      if(id) onArrive(id);
    }
  }
  world.addEventListener('pointerdown',e=>{
    if(!active()||e.target.closest('button')) return;
    drag={x:e.clientX,y:e.clientY,pan};
    world.setPointerCapture(e.pointerId);
  });
  world.addEventListener('pointermove',e=>{
    if(!drag) return;
    if(Math.abs(e.clientX-drag.x)>8 || drag.panning){
      drag.panning=true;
      goal=null; marker.hidden=true;
      pan=drag.pan+e.clientX-drag.x;
      camera();
      pan=dx-($('app').clientWidth/2-centerX*zoom);
    }
  });
  world.addEventListener('pointercancel',()=>{drag=null;});
  world.addEventListener('pointerup',e=>{
    const tap=drag&&!drag.panning; drag=null;
    if(!active()||!tap) return;
    const x=(e.clientX-dx)/zoom, y=(e.clientY-dy)/zoom;
    const near=Object.entries(places).find(([id,p])=>{
      const actor=cast[id]?.walk?null:cast[id];
      const mx=actor?.x??p.left, my=actor?.y??(p.top+134);
      return Math.abs(x-mx)<55 && y>my-129 && y<my+6;
    });
    if(near) go(near[0]); else walk(ground(x,y));
  });
  window.addEventListener('keydown',e=>{
    if(!active() || e.altKey || e.ctrlKey || e.metaKey) return;
    const key=e.key.toLowerCase();
    if(['arrowright','arrowleft','arrowup','arrowdown','w','a','s','d'].includes(key)){
      keys.add(key);e.preventDefault();
    } else if(key==='e' && !e.repeat){
      const dist=id=>distance(places[id],buddies[0]);
      go(Object.keys(places).sort((a,b)=>dist(a)-dist(b))[0]);
    }
  });
  window.addEventListener('keyup',e=>{
    if(keys.delete(e.key.toLowerCase())&&!keys.size) buddies.forEach(a=>place(a));
  });
  window.addEventListener('blur',()=>keys.clear());
  window.addEventListener('resize',layout);
  let previous=0;
  function loop(t){
    if(active()){
      const dt=Math.min(.05,(t-previous)/1000);
      patrol(dt);
      if(active())move(dt,t);
    }
    // The booth sign hangs high above the street. Use the stop on the
    // walkable path for distance, so the loudest spot is beside the anvil.
    const forge=state?.map==='town' && active() && places.smith;
    Sound.forge(forge ? clamp((355-distance(buddies[0],forge))/300,0,1) : 0);
    previous=t;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.Field={show,stop,go,react,places:()=>places};
})();
