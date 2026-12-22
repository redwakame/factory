(() => {
  'use strict';
  const E=PizzaEngine, audio=PizzaSound, scene=PizzaScene;
  const $=id=>document.getElementById(id);
  const paths={
    paw:'M5 19Q3 15 9 11Q12 8 15 11Q22 16 19 19Q18 21 12 19Q6 21 5 19ZM3 8v2M8 4v2M15 4v2M21 8v2',
    go:'M3 12h17M13 4l8 8-8 8',
    restart:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    help:'M7.5 8a4.5 4.5 0 1 1 7 3.8Q12 13 12 15M12 20v.01',
    pause:'M8 5v14M16 5v14',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
    clock:'M4 8a9 9 0 1 1-1 6M2 4v5h5M12 7v5l4 2',
    photo:'M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    brake:'M12 5l-8 7 8 7M20 5l-8 7 8 7',boost:'M4 5l8 7-8 7M12 5l8 7-8 7',
    tool:'M15 3a6 6 0 0 0-7 8l-6 6a3 3 0 0 0 4 4l7-7a6 6 0 0 0 8-7l-4 4-5-4Z',
    save:'M12 3v12M7 11l5 5 5-5M4 16v5h16v-5',
    undo:'M4 10l6-6M4 10l6 6M4 10h9q7 0 7 9',
    warn:'M12 2 1 21h22L12 2ZM12 9v4M12 17v.1',
    tick:'M3 12l6 6L21 6'
  };
  const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="'+(k==='paw'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='paw'||k==='pause'?4:2.5)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  const button=(id,k,txt,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+icon(k)+txt+'</button>';
  let en=new URLSearchParams(location.search).get('lang')==='en',quiet=false,mode='loading',paused=false;
  const t=(a,b)=>en?b:a;
  const names={spring:['避震簧','Spring'],strap:['固定帶','Strap'],basket:['貨籃','Basket'],weight:['配重','Weight'],brace:['三角架','Brace'],chute:['減速傘','Chute']};
  const hint={
    spring:['吸收彈力，減少翹頭','Absorbs bounce and limits wheelies'],
    strap:['壓緊盒蓋，防止彈飛','Holds the lid down against lift'],
    basket:['擋住滑動的盒子','Stops the box sliding forward'],
    weight:['壓低車頭，平衡後座','Offsets a heavy tail'],
    brace:['穩住車身，減少傾斜','Keeps the frame from tipping'],
    chute:['增加風阻，減少前滑','Adds drag to reduce sliding']
  };
  const locationNames=()=>t(['貨架','車架','車頭'],['Rack','Frame','Front']);
  const namesOfFaults=()=>t(['彈飛','前滑','翹頭'],['Lift','Slide','Tilt']);
  const headline=()=>t(['披薩先去泡湯了。','超車的竟然是披薩！','前輪離家出走了。'],['Pizza, now with fountain water.','Overtaken by my own pizza!','One wheel is plenty. Right?']);
  // Quick play starts with an ordinary ride for the echo. After delivery,
  // the last trip becomes the next echo. Free riding records both trips.
  let guided=true, speed=0, frozen=false, previous=null, hints=true;
  const speedName=()=>t(['慢慢騎','正常騎','衝過去'],['Slow','Steady','Fast'])[speed+1];
  const live=()=>['record','echo','replay'].includes(mode);
  let first,ride,evt,result,rig,history,selected,stuntAt,firstPhoto,lastPhoto,manual,photoChoice,snaps;
  let captured=null,attempts,held=0,pulse=0,frameId=0,then=0,carry=0;
  const tick=1000/E.hz;
  const resetKeys=()=>{held=0;pulse=0;};
  const play=key=>audio.play(key);
  const $view=$('view');
  const route=()=>({mode,ride,echo:mode==='record'?null:first,evt,result,gear:rig,sec:stuntAt/E.hz});
  function switchTo(next){
    mode=next;resetKeys();
    if(window.scrollY>0)window.scrollTo(0,0);
    $('toy').className=next;
    $('street').hidden=next==='bench'||next==='photo'||next==='win';
    $('photo').hidden=!['photo','win'].includes(next);
    $('workshop').hidden=next!=='bench';
    if(next!=='loading')audio.scene(next==='between'?'ready':next);
    render();
  }
  function reset(lastRide=null){
    previous=lastRide;guided=true;frozen=false;hints=!lastRide;
    cancelAnimationFrame(frameId);
    first=ride=evt=result=firstPhoto=lastPhoto=manual=null;
    snaps={};secondTape=null;captured=null;
    attempts=stuntAt=0;history=[];rig=E.empty();selected=null;photoChoice='last';
    switchTo('ready');
  }
  function manualRide(){
    reset();guided=false;start('record');
  }
  function deliver(choice){
    speed=choice;
    first=E.run(previous||[]).ride;
    start('echo');
  }
  function start(next){
    frozen=false;
    if(next==='replay')attempts++;
    ride=E.newRide();evt=result=null;stuntAt=0;manual=null;
    switchTo(next);
    play('go');resume();
  }
  function resume(){
    cancelAnimationFrame(frameId);
    then=performance.now();carry=0;
    frameId=requestAnimationFrame(frame);
  }
  function frame(now){
    if(!live()||paused||frozen)return;
    carry+=Math.min(100,now-then);then=now;
    while(carry>=tick&&live()&&!frozen){
      carry-=tick;
      advance();
    }
    if(!live()||frozen)return;
    scene.paint($view,route());updateTrack();
    frameId=requestAnimationFrame(frame);
  }
  function snapshot(){
    const shot=document.createElement('canvas');
    shot.width=$view.width;shot.height=$view.height;
    shot.getContext('2d').drawImage($view,0,0);
    return shot.toDataURL('image/jpeg',.93);
  }
  function advance(){
    if(evt){
      stuntAt++;
      if(stuntAt===31){
        scene.paint($view,route());
        lastPhoto=snapshot();
        if(mode==='echo')firstPhoto=lastPhoto;
        // Freeze exactly on the evidence. The first picture has no time limit.
        if(guided&&mode==='echo'){
          frozen=true;render();return;
        }
        play('snap');
      }
      if(stuntAt===71)play(['splash','slide','bump'][result.fault]||'success');
      if(stuntAt===92){
        if(result.success){scene.paint($view,route());lastPhoto=snapshot();}
        photoChoice='last';
        switchTo(result.success?'win':'photo');
      }
      return;
    }
    if(mode==='replay')E.step(ride,secondTape[ride.tick]);
    else E.step(ride,guided?speed:held||(pulse>0?1:pulse<0?-1:0));
    pulse-=Math.sign(pulse);
    if(mode==='record'){
      if(ride.tick===ride.gateAt)play('bell');
      if(ride.x>=E.finish){first=ride;switchTo('between');}
    }else{
      if(ride.tick===E.delay)play('bell');
      evt=E.collision(ride,first);
      if(evt){
        if(mode==='echo')secondTape=ride.tape.slice();
        result=E.evaluate(evt,rig);resetKeys();play('flip');
        $('caption').textContent=result.success?t('穩住了！','Steady!'):headline()[result.fault];
        $('caption').hidden=false;
      }
    }
  }
  let secondTape;
  function updateTrack(){
    if(guided){
      if(!evt&&mode==='echo'&&ride.tick===E.delay)$('caption').textContent=t('看左邊，藍色分身來了！','Watch the blue rider on the left!');
      return;
    }
    const elapsed=(ride.tick+stuntAt)/60;
    $('time').textContent=elapsed.toFixed(1)+' s';
    const cue=evt && !result.success && stuntAt>=1 && stuntAt<=62;
    const snap=$('snap');
    if(snap.classList.contains('cue')!==Boolean(cue)){
      snap.classList.toggle('cue',!!cue);
      snap.innerHTML=icon('photo')+(cue?t('快拍！','Now!'):t('快拍','Snap'));
    }
    $('clockbar').style.setProperty('--position',clampedProgress()+'%');
  }
  function clampedProgress(){return Math.max(0,Math.min(100,100*(ride.x-E.start)/(E.finish-E.start)));}
  function render(){
    document.documentElement.lang=en?'en':'zh-Hant';
    document.title='Shape Alive! '+t('拼出生命｜披薩特急','· Pizza Express');
    $('brandName').textContent=t('拼出生命','PIZZA EXPRESS');
    $('lang').textContent=t('EN','中');
    $('pause').innerHTML=icon(live()?'pause':'help');
    $('pause').setAttribute('aria-label',live()?t('暫停','Pause'):t('玩法說明','How to play'));
    $('sound').setAttribute('aria-label',quiet?t('開啟音效','Unmute'):t('靜音','Mute'));
    $('sound').innerHTML=icon(quiet?'mute':'sound');
    $('chapter').textContent=mode==='win'?t('熱騰騰送達！','Freshly delivered!'):
      mode==='photo'?t('這張照片太離譜！','What a shot!'):
      mode==='bench'||mode==='replay'?t('改寫結局','Rewrite the ending'):t('昨天的我，別來亂！','Not now, past me!');
    $('foot').className='';
    if(mode==='loading'){$('caption').textContent=t('披薩出爐中…','Baking your pizza…');return;}
    if(mode==='photo'||mode==='win'){showPhoto();return;}
    if(mode==='bench'){workshop();return;}
    if(guided){renderQuickRide();return;}
    const waiting=mode==='ready'||mode==='between';
    $('time').hidden=waiting;
    $('film').hidden=!manual||waiting;
    $('phase').textContent=mode==='ready'?t('第 1 話','Episode 1'):mode==='record'?t('昨天 · 試跑','Yesterday'):mode==='replay'?t('重演 ','Take ')+attempts:t('今天 · 外送','Today');
    $('view').setAttribute('aria-label',t('黃金獵犬騎機車送披薩','A golden retriever delivering pizza by scooter'));
    $('caption').hidden=false;
    $('caption').textContent=mode==='ready'?t('昨天的分身，今天來搗蛋！','Yesterday’s ride comes back to haunt you!'):
      mode==='between'?t('分身會照原速出發。這次多了一盒披薩！','Your echo will repeat that ride. This time you carry pizza!'):
      mode==='record'?t('按住加速或減速，錄下車速。','Hold Slow or Fast to change speed.'):
      mode==='echo'?t('快拍鈕亮起時按下，解鎖提示！','Tap Snap when lit for a clue!'):
      t('原路重演，看看零件撐不撐得住。','Same ride, new gear. Will it hold?');
    if(evt)$('caption').textContent=result.success?t('穩住了！','Steady!'):headline()[result.fault];
    scene.paint($view,waiting?{mode:'ready',hideTags:true}:route());
    const foot=$('foot');
    if(waiting){
      foot.className='ready';
      const yesterday=mode==='ready';
      foot.innerHTML='<div class="ticket">'+PizzaArt(yesterday?'pizza':'closed')+'<div><b>'+
        (yesterday?t('披薩特急','Pizza Express'):t('已錄下昨天的車程','Route recorded'))+'</b><small>'+
        (yesterday?t('分身闖禍 · 事故快拍 · 改裝救援','Race your echo · Snap · Rebuild'):t('分身壓板時間 ','Echo hits the board at ')+((first.gateAt+E.delay)/60).toFixed(2)+' s')+'</small></div></div>'+
        button('begin','go',yesterday?t('開始試跑','Start ride'):t('出發送餐','Deliver'),true);
      $('begin').onclick=()=>start(yesterday?'record':'echo');
    }else{
      foot.className='driving';
      foot.innerHTML=(mode==='replay'?'<b>'+t('重演中','Replay')+'</b>':
        button('brake','brake',t('減速','Slow'))+button('boost','boost',t('加速','Fast')))+
        '<div id="clockbar"><div id="track"><span id="pin">'+icon('paw')+'</span></div></div>'+
        button('snap','photo',t('快拍','Snap'),true);
      updateTrack();
      for(const [id,dir] of [['brake',-1],['boost',1]]){
        const b=$(id);if(!b)continue;
        b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);steer(dir);};
        b.onlostpointercapture=()=>release(dir);
        b.onclick=e=>{if(!e.detail){steer(dir);release(dir);}};
      }
      $('snap').onclick=()=>{
        manual=snapshot();snaps[mode]=manual;
        if(evt&&!result.success&&stuntAt>=1&&stuntAt<=62){
          captured=['strap','basket','weight'][result.fault];
          $('caption').textContent=t('拍到了！零件提示已解鎖。','Got it! Part clue unlocked.');
        }
        $('film').hidden=false;$('thumb').src=manual;play('snap');
      };
    }
  }
  function renderQuickRide(){
    const ready=mode==='ready',replay=mode==='replay',foot=$('foot');
    $('time').hidden=$('film').hidden=true;
    $('chapter').textContent=ready?t('披薩特急','Pizza Express'):
      frozen?t('抓到這一幕！','Freeze frame!'):replay?t('再送一次','Take two'):t('保住披薩！','Save the pizza!');
    $('phase').textContent=ready?t('第 1 話','Episode 1'):replay?t('改裝後','Rebuilt'):speedName();
    $('caption').hidden=false;
    $('caption').textContent=ready?
      previous?t('上次的你變成藍色分身，會照原速踩翹板！','Your last ride is back in blue, at the same speed!'):
        t('藍色分身會踩翹板，小心披薩！','Watch out! Blue will tip the seesaw.'):
      frozen?headline()[result.fault]:evt?(result.success?t('穩住了！','Steady!'):headline()[result.fault]):
      replay?t('同樣的速度，看看這次能不能送達！','Same speed, new parts. Will it hold?'):
      ride.tick>=E.delay?t('看左邊，藍色分身來了！','Watch the blue rider on the left!'):
        t('紅車是你。留意左邊的翹板！','You’re on red. Watch the left end!');
    $('view').setAttribute('aria-label',t('你的紅車在右側，藍色分身踩下翹板左側。','You ride the red scooter. The blue rider hits the left end.'));
    scene.paint($view,ready?{mode:'ready',en}:route());
    if(ready){
      foot.className='speeds';
      foot.innerHTML='<div class="order">'+PizzaArt('closed')+'<div><b>'+t('選個速度試送披薩','Pick a speed for your test run')+'</b><small>'+
        t('拍下意外，再改裝機車保住披薩。','Snap the spill. Fix the scooter.')+'</small></div></div>'+
        '<div class="choices">'+button('slow','brake',t('慢慢騎','Slow'))+button('begin','go',t('正常騎','Steady'))+button('fast','boost',t('衝過去','Fast'))+'</div>';
      ['slow','begin','fast'].forEach((id,i)=>$(id).onclick=()=>deliver(i-1));
    }else if(frozen){
      foot.className='shutter';
      foot.innerHTML='<b>'+t('時間暫停！拍張照找出原因。','Time out! Snap a photo for clues.')+'</b>'+
        button('snap','photo',t('拍下事故','Take photo'),true);
      $('snap').onclick=()=>{if(!frozen)return;frozen=false;play('snap');photoChoice='last';switchTo('photo');};
    }else{
      foot.className='watch';
      foot.innerHTML=PizzaArt('closed')+'<b>'+t(replay?'自動試車中…':'自動騎行中，等畫面停住再拍照。',replay?'Testing your fix…':'Watch the ride. Take a photo when it freezes.')+'</b>';
    }
  }
  function steer(dir){
    if(guided||evt||mode==='replay'||!live()||paused)return;
    held=dir;pulse=dir*14;
    $('boost').classList.toggle('pressed',dir>0);
    $('brake').classList.toggle('pressed',dir<0);
  }
  function release(dir){
    if(held===dir)held=0;
    $(dir>0?'boost':'brake')?.classList.remove('pressed');
  }
  function showPhoto(){
    const win=mode==='win';
    const choices=[['last',lastPhoto],['first',attempts&&firstPhoto],...Object.entries(snaps)].filter(row=>row[1]);
    const idx=Math.max(0,choices.findIndex(row=>row[0]===photoChoice));
    $('shot').src=choices[idx][1];
    $('shot').style.objectPosition=win&&photoChoice==='last'?'right':'center';
    const legends={record:t('昨天的快拍','Yesterday’s snapshot'),echo:t('今天的快拍','Today’s snapshot'),replay:t('重演快拍','Replay snapshot')};
    const legend=legends[photoChoice]||(photoChoice==='first'?t('改裝前的那一秒','Before the rebuild'):
      win?t('這次，起司一片都沒少！','Every last slice made it!'):headline()[result.fault]);
    $('legend').innerHTML=legend+icon('paw');
    $('shot').alt=legend;
    $('stampTitle').textContent=(win?t('外送收據','Delivery note'):t('事故紀錄','Incident'))+' #'+String(attempts+1).padStart(2,'0');
    const secs=n=>(n/E.hz).toFixed(2)+' s';
    const incident=evt.difference<0?t('搶先衝出跳板','Launched before the echo'):
      evt.difference>0?t('分身先壓下跳板','Echo hit first'):t('撞上分身的彈射','Echo launched you');
    const evidence=[
      ['clock',t('分身壓板 ','Echo trigger ')+secs(first.gateAt+E.delay)],
      ['go',incident+' · '+secs(evt.tick)],
      [win?'tick':'warn',win?t('第 '+attempts+' 次改裝成功','Fixed in '+attempts+(attempts===1?' try':' tries')):
        t(['盒蓋彈開，披薩落水','衝太快，披薩往前滑','車頭抬起，盒子往後掉'],['Lid popped. Pizza took a dip.','Too fast! The pizza slid forward.','Wheelie! The box fell off the back.'])[result.fault]]
    ];
    if(guided){
      $('chapter').textContent=win?t('披薩送到啦！','Pizza delivered!'):t('找出原因','What went wrong?');
      $('stampTitle').textContent=win?t('送餐成功','Delivery note'):t('事故快照','Test photo');
      const cause=evt.difference<0?t('你衝出翹板時，分身還沒踩下去。','You sped off before the blue rider hit the board.'):
        evt.difference>0?t('分身先壓下左邊，你騎上了斜坡。','The blue rider tipped the board into a ramp.'):
        t('分身壓下左邊，你這頭彈起來了。','The blue rider pushed down and bounced you up.');
      evidence[0]=['go',speedName()+' · '+(win?t('這次披薩穩穩的！','The pizza stayed put!'):cause)];
      evidence[1]=['tool',win?rig.filter(Boolean).map(k=>t(...names[k])).join(' + '):
        t(['盒蓋彈開，得把它固定住。','盒子往前滑，得減少衝力。','車頭翹起，得讓前輪貼地。'],['The lid flew open. Hold it shut.','The box slid. Slow it down.','The front lifted. Balance the scooter.'])[result.fault]];
      if(!win)evidence.pop();
    }
    $('evidence').innerHTML=evidence.map(([k,s])=>'<p>'+icon(k)+s+'</p>').join('');
    $('stamp').textContent=win?t('準時送達','Delivered'):guided?t('試送完成','Test done'):t('外送失敗','Failed');
    $('foot').innerHTML=(choices.length>1?button('compare','photo',photoChoice==='last'?t('換照片','Photos'):t('換照片','Next photo')):'')+
      button('save','save',t('存照片','Save'))+
      (win&&guided?button('manualWin','boost',t('自由騎','Free ride')):win?'':button('retry','restart',t('重跑','Restart')))+
      button('next',win?'restart':'tool',win?t('再玩一次','New run'):guided?t('去改裝','Fix scooter'):t('改寫結局','Rebuild'),true);
    if($('manualWin'))$('manualWin').onclick=manualRide;
    if($('compare'))$('compare').onclick=()=>{photoChoice=choices[(idx+1)%choices.length][0];showPhoto();};
    $('save').onclick=()=>{
      const a=document.createElement('a');a.href=$('shot').src;
      a.download='Shape-Alive-'+(win?'delivery':'incident')+'-'+photoChoice+'.jpg';
      document.body.append(a);a.click();a.remove();
    };
    if($('retry'))$('retry').onclick=()=>modal('restart');
    $('next').onclick=()=>{if(win)reset(guided?secondTape:null);else{selected=null;switchTo('bench');}};
  }
  function edit(next){
    if(!next){play('wrong');$('tips').textContent=t('超過 6 kg！先拆一件或換輕一點的零件。','Over 6 kg! Remove a part or try a lighter one.');return;}
    if(!rig.every((k,i)=>k===next[i]))history.push(rig);
    rig=next;selected=null;play('attach');renderRig();
  }
  function place(i){
    if(selected)edit(E.fit(rig,selected,i));
    else if(rig[i])edit(rig.map((k,j)=>i===j?null:k));
    else $('tips').textContent=t('先選一件零件，再點車上的安裝點。','Choose a part first. Then tap a mount.');
  }
  function renderRig(){
    const sim=E.evaluate(evt,rig);
    const step=guided&&hints?E.suggest(evt,rig):null;
    const target=selected?(step?.key===selected?step.slot:E.parts[selected].mount):step?.key===null?step.slot:-1;
    $('mounts').innerHTML=rig.map((key,i)=>{
      const desc=locationNames()[i]+(key?' · '+t(...names[key]):'');
      return '<button data-mount="'+i+'" class="socket'+(key?' filled':'')+
        (i===target?' recommend':'')+'" aria-label="'+desc+'" title="'+desc+'">'+(key?PizzaArt(key):locationNames()[i])+'</button>';
    }).join('');
    for(const node of $('mounts').children)node.onclick=()=>place(+node.dataset.mount);
    for(const node of $('parts').children){
      const k=node.dataset.k;
      node.classList.toggle('clue',guided?step?.key===k&&!selected:captured===k);
      node.classList.toggle('fitted',rig.includes(k));
      node.classList.toggle('selected',selected===k);
      node.setAttribute('aria-pressed',String(selected===k));
    }
    $('balance').innerHTML='<b>'+sim.kg+' / 6 kg</b>'+namesOfFaults().map((name,i)=>{
      const ok=sim.stress[i]<=0;
      return '<span class="'+(ok?'ok':'')+'">'+name+' '+(ok?'✓':guided?'!':'+'+sim.stress[i])+'</span>';
    }).join('');
    $('undo').disabled=history.length===0;
    $('replay').disabled=rig.every(k=>!k);
    if(guided){
      const slot=locationNames()[target];
      $('chapter').textContent=t('改裝機車','Fix the scooter');
      $('tips').textContent=selected?
        t('點「'+slot+'」裝上'+names[selected][0]+'。'+hint[selected][0]+'。','Tap '+slot+' for the '+names[selected][1].toLowerCase()+'. '+hint[selected][1]+'.'):
        sim.success?t('三項都打勾了！按「再送一次」試車。','Three checks! Tap Deliver to test the fix.'):
        step?step.key?t('點亮起的「'+names[step.key][0]+'」，再點「'+locationNames()[step.slot]+'」。','Tap the '+names[step.key][1].toLowerCase()+', then tap '+locationNames()[step.slot]+'.'):
          t('點「'+slot+'」拆下'+names[rig[target]][0]+'，騰出空間。','Tap '+slot+' to remove the '+names[rig[target]][1].toLowerCase()+'.'):
        t('選零件，再點安裝位置。讓三項都打勾！','Pick a part, then a mount. Get three checks!');
      $('mission').textContent=sim.success?t('準備出發！','Ready to ride!'):
        t(['固定披薩盒','別讓盒子前滑','壓低車頭'],['Secure the lid','Stop the slide','Balance the front'])[sim.fault];
      $('replay').disabled=!sim.success;
      $('replay').innerHTML=icon('go')+t('再送一次','Deliver');
      $('hints').textContent=hints?t('關提示','Hints off'):t('看提示','Hints on');
      return;
    }
    $('tips').textContent=selected?
      t(...names[selected])+' · '+E.parts[selected].kg+' kg · '+t(...hint[selected])+
      t('。建議裝在',' · Best on the ')+locationNames()[E.parts[selected].mount]+t('。','.') :
      sim.success?t('三項都過關了，重演一次來驗證！','All three checks pass. Replay to prove it!'):
      captured&&!rig.includes(captured)?t('快拍提示 · 試試把「'+names[captured][0]+'」裝在'+locationNames()[E.parts[captured].mount]+'。','Snapshot tip · Try the '+names[captured][1].toLowerCase()+' on the '+locationNames()[E.parts[captured].mount].toLowerCase()+'.'):
      t('點選或拖放零件到車身，點已裝零件可拆卸。','Tap or drag a part to a mount. Tap again to remove it.');
    $('mission').textContent=sim.success?t('準備出發！','Ready to ride!'):t('挑戰 · ','Fix · ')+t(['別讓披薩彈飛','阻止披薩前滑','別讓前輪翹起'],['Keep the lid on','Stop the slide','Hold the nose down'])[sim.fault];
  }
  let drag=null;
  function endDrag(commit){
    if(!drag)return;
    const {ghost,target,key}=drag;
    drag=null;ghost?.remove();
    if(target){
      target.classList.remove('over');
      if(commit)edit(E.fit(rig,key,+target.dataset.mount));
    }
  }
  function workshop(){
    $('partsTitle').textContent=t('改裝零件','Parts');
    $('memory').setAttribute('aria-label',t('查看原始事故照','Original incident'));
    $('memory').onclick=()=>modal('memory');
    $('incident').src=firstPhoto;
    $('parcel').innerHTML=PizzaArt('closed');
    $('vehicle').alt=t('機車改裝台','Scooter workshop');
    $('parts').innerHTML=['spring','strap','basket','weight','brace','chute'].map(k=>
      '<button class="piece" data-k="'+k+'" title="'+t(...hint[k])+'">'+PizzaArt(k)+t(...names[k])+'</button>').join('');
    for(const node of $('parts').children){
      const key=node.dataset.k;
      let moved=false;
      node.onclick=e=>{
        if(moved&&e.detail)return;
        selected=key===selected?null:key;
        renderRig();
      };
      node.onpointerdown=e=>{
        if(drag||!e.isPrimary)return;
        moved=false;node.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,key,pointer:e.pointerId};
      };
      node.onpointermove=e=>{
        if(!drag||drag.pointer!==e.pointerId)return;
        if(!drag.ghost){
          if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
          moved=true;selected=key;renderRig();
          const ghost=drag.ghost=document.createElement('div');ghost.id='dragged';
          ghost.innerHTML=PizzaArt(key);document.body.append(ghost);
        }
        drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
        drag.target?.classList.remove('over');
        drag.target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.socket');
        drag.target?.classList.add('over');
      };
      node.onpointerup=e=>{if(e.pointerId===drag?.pointer)endDrag(true);};
      node.onlostpointercapture=e=>{if(e.pointerId===drag?.pointer)endDrag(false);};
    }
    $('foot').innerHTML=button('undo','undo',t('復原','Undo'))+button('retry','restart',t('重跑','Restart'))+
      button('replay','go',t('重演事故','Replay'),true);
    if(guided){
      $('retry').outerHTML='<button id="hints"></button>';
      $('hints').onclick=()=>{hints=!hints;renderRig();};
    }else $('retry').onclick=()=>modal('restart');
    $('undo').onclick=()=>{if(history.length){rig=history.pop();selected=null;play('undo');renderRig();}};
    $('replay').onclick=()=>start('replay');
    renderRig();
  }
  function modal(kind){
    if($('dialog').open||mode==='loading')return;
    endDrag(false);release(-1);release(1);resetKeys();paused=true;
    audio.scene('pause');
    const mem=kind==='memory',restart=kind==='restart';
    $('modalTitle').textContent=mem?t('原始事故','Original incident'):restart?t('重新開始？','Start over?'):live()?t('暫停外送','Paused'):t('披薩特急玩法','How to play');
    $('details').innerHTML=mem?'<img src="'+firstPhoto+'" alt="">':
      restart?'<p>'+t('這趟的照片、行車紀錄和改裝都會清除。','This clears the photos, both runs and the current build.')+'</p>':
      [t('昨天先試跑。機車會自己前進，按住減速或加速改變車速，也能用鍵盤 ← →。','Yesterday, ride through the square. Hold Slow or Fast, or use ← and →. The scooter drives itself.'),
       t('今天，分身會晚 1.3 秒照原路出發。你的車速會影響披薩怎麼掉。自動拍照會記錄事故，快拍鈕亮起時自己補拍，能解鎖零件提示。','Today your echo sets off 1.3 seconds late. Your speed determines the spill. The camera catches it automatically. Tap Snap when it lights up for a part clue.'),
       t('看事故照找原因。選零件再點安裝點，虛線是建議位置。最多 6 kg，讓三個紅色數字都變成勾，再重演相同車程。','Read the photo. Choose a part and tap a mount. Dashed rings show the best fit. Stay within 6 kg and turn all three red numbers into checks, then replay the ride.')].map(s=>'<p>'+s+'</p>').join('');
    if(guided&&!mem&&!restart){
      $('details').innerHTML=[
        t('選一個速度。紅車是你，藍車是分身。牠會把翹板踩下去，看看披薩怎麼掉！','Pick a speed. You ride the red scooter. Watch what happens when your blue double hits the seesaw.'),
        t('畫面停住就拍照。這一趟是試送，拍到意外就算完成。','Take a photo when the action freezes. The mishap is part of the test ride.'),
        t('依照片修車。點零件，再點車上的位置。三項都打勾就再送一次！','Use the photo to fix the scooter. Tap a part and then its mount. Get three checks and deliver again!'),
        t('再玩時，分身會重播上次的車速。想親自控制兩趟車速，可選「自由騎」。','Next time the blue rider copies your last ride. Choose Free ride to drive both trips yourself.')
      ].map(s=>'<p>'+s+'</p>').join('');
    }
    $('modalActions').innerHTML=(restart?button('cancel','undo',t('取消','Cancel')):mode!=='ready'?button('retryModal','restart',t('重跑','Restart')):'')+
      button('resume',restart?'restart':'go',restart?t('確定重跑','Start over'):live()?t('繼續','Resume'):t('回遊戲','Back'),true);
    if(mode==='ready'&&!restart){
      $('modalActions').insertAdjacentHTML('afterbegin',button('manual','boost',t('自由騎','Free ride')));
      $('manual').onclick=()=>{$('dialog').close();paused=false;manualRide();};
    }
    const close=()=>{$('dialog').close();paused=false;audio.scene(mode==='between'?'ready':mode);if(live())resume();};
    $('dialog').oncancel=e=>{e.preventDefault();close();};
    if($('cancel'))$('cancel').onclick=close;
    if($('retryModal'))$('retryModal').onclick=()=>{$('dialog').close();modal('restart');};
    $('resume').onclick=()=>{if(restart){$('dialog').close();paused=false;reset();}else close();};
    $('dialog').showModal();$('resume').focus();
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $('pause').onclick=()=>modal('help');
  $('lang').onclick=()=>{endDrag(false);resetKeys();en=!en;render();};
  $('sound').onclick=()=>{
    quiet=!quiet;audio.mute(quiet);if(!quiet)audio.unlock();
    $('sound').innerHTML=icon(quiet?'mute':'sound');
    $('sound').setAttribute('aria-label',quiet?t('開啟音效','Unmute'):t('靜音','Mute'));
  };
  document.addEventListener('click',e=>{
    if(e.target.closest('button')&&!quiet&&e.target!==$('sound')){audio.unlock();play('click');}
  },true);
  window.addEventListener('resize',()=>{
    if(mode==='ready'||mode==='between')scene.paint($view,{mode:'ready',en,hideTags:!guided});
    else if(frozen)scene.paint($view,route());
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())modal('pause');});
  window.addEventListener('blur',()=>{release(-1);release(1);endDrag(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!paused){modal('help');return;}
    if(!live()||paused)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();if(!e.repeat)steer(e.key==='ArrowLeft'?-1:1);
    }
  });
  document.addEventListener('keyup',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')release(e.key==='ArrowLeft'?-1:1);
  });
  render();
  scene.init().then(reset).catch(()=>{
    $('caption').textContent=t('圖片沒有載入，請重新整理。','Could not load the artwork. Please reload.');
  });
})();
