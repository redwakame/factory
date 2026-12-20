/* Original scores and Foley for World Tour. All sounds are synthesized locally. */
(() => {
  'use strict';

  // Bass note followed by the three keys in the left-hand piano voicing.
  const chords = {
    C:  [36,55,60,64], C6: [36,57,60,64], Cm: [36,55,60,63],
    D7: [38,54,57,60], Dm: [38,53,57,60],
    Em: [40,55,59,64], E7: [40,56,59,62],
    F:  [41,57,60,65], Fm: [41,56,60,65],
    G:  [43,55,59,62], G7: [43,53,59,62],
    Am: [45,55,60,64], A7: [45,55,61,64],
    Bm: [35,54,59,62], B7: [35,57,63,66],
    D:  [38,57,62,66], Eb: [39,55,58,63],
    Gm: [43,55,58,62], Bb: [34,53,58,62],
    // Open koto tunings shared by the two Japanese melodies.
    jD: [38,50,57,62], jA: [45,52,57,62],
    jB: [35,50,55,59], jF: [41,53,57,62]
  };

  // One row per bar, one slot per eighth note. Zero ties, -1 rests.
  const parisScores = [
    { // Noël on the Left Bank · swung four
      beat:60/112, swing:.59,
      bars:[
        ['C6',76,0,79,81,79,0,72,0],
        ['Em',71,0,74,76,79,0,0,-1],
        ['F', 77,0,81,84,81,0,77,76],
        ['G7',74,0,0,71,74,0,79,-1],
        ['C', 76,0,79,81,79,0,76,0],
        ['A7',73,0,76,79,81,0,0,79],
        ['Dm',77,0,74,0,69,0,72,74],
        ['G7',71,0,0,-1,67,69,71,74],
        ['C6',76,0,79,81,84,0,79,0],
        ['Em',83,0,79,76,74,0,0,-1],
        ['F', 72,0,77,79,81,0,79,77],
        ['Fm',80,0,0,77,75,0,72,-1],
        ['C', 76,0,72,0,79,0,76,74],
        ['Dm',77,0,74,0,81,0,77,76],
        ['G7',74,76,77,79,83,0,81,79],
        ['C', 84,0,0,0,-1,0,76,79],
        ['Am',81,0,0,76,72,0,71,69],
        ['E7',68,0,71,74,76,0,0,-1],
        ['Am',72,0,76,79,81,0,83,84],
        ['D7',81,0,0,78,74,0,0,-1],
        ['Dm',77,0,74,0,69,72,74,77],
        ['G7',79,0,0,74,71,0,69,71],
        ['C6',72,0,0,76,79,0,0,-1],
        ['D7',78,0,81,0,74,0,0,-1]
      ]
    },
    { // Snowfall on Rue des Étoiles · musette waltz
      beat:60/125, swing:.50,
      bars:[
        ['G', 71,74,79,0,0,78],
        ['Bm',74,0,71,0,0,-1],
        ['C', 72,76,79,0,81,79],
        ['D7',78,0,74,0,0,69],
        ['Bm',71,74,78,0,74,0],
        ['Em',76,0,79,0,83,0],
        ['Am',84,0,81,79,76,72],
        ['D7',74,0,0,0,-1,69],
        ['G', 71,74,79,0,0,78],
        ['B7',75,0,71,0,0,75],
        ['Em',76,79,83,0,81,79],
        ['E7',80,0,76,0,0,74],
        ['Am',72,0,76,0,81,83],
        ['D7',84,0,81,0,78,74],
        ['G', 79,0,0,0,0,-1],
        ['G7',77,0,74,0,71,0],
        ['C', 72,0,76,79,84,0],
        ['Cm',83,0,79,0,75,0],
        ['Bm',74,0,78,81,83,0],
        ['E7',80,0,76,0,71,74],
        ['Am',72,0,76,79,81,84],
        ['D7',81,0,78,0,74,78],
        ['G', 79,0,0,0,0,-1],
        ['G7',67,71,74,0,77,0]
      ]
    }
  ];

  const egyptScores = [
    { // Lanterns at the souk · plucked D Hijaz over a four-beat drum cycle
      beat:60/106, swing:.5,
      bars:[
        ['D',  62,0,69,67,66,0,63,62],
        ['Eb', 63,0,67,70,0,67,63,-1],
        ['Gm', 67,0,70,69,67,0,63,0],
        ['D',  66,67,69,0,0,-1,63,66],
        ['D',  69,0,74,72,70,69,0,67],
        ['Cm', 67,0,63,0,60,0,-1,63],
        ['Eb', 70,69,67,0,63,66,67,63],
        ['D',  62,0,0,0,-1,69,70,72],
        ['Gm', 74,0,0,75,74,0,70,0],
        ['Cm', 72,0,70,67,0,0,-1,67],
        ['Eb', 70,0,0,72,75,0,74,72],
        ['D',  69,0,0,0,66,67,69,-1],
        ['Gm', 70,0,74,0,79,0,75,74],
        ['Eb', 75,0,0,72,70,0,-1,67],
        ['Cm', 63,0,67,69,70,67,63,0],
        ['D',  66,67,69,0,62,0,0,-1],
        ['D',  62,0,69,67,66,0,63,62],
        ['Eb', 63,0,67,70,0,67,63,-1],
        ['Gm', 67,69,70,0,74,0,70,67],
        ['D',  66,0,69,-1,74,0,-1,69],
        ['Cm', 72,0,70,67,63,0,60,0],
        ['Eb', 63,67,70,0,75,0,74,72],
        ['D7', 69,0,66,67,69,72,70,69],
        ['Gm', 67,0,0,0,-1,0,62,65]
      ]
    },
    { // Dunes at dusk · lilting six, the flute hands the tune to the strings
      beat:60/119, swing:.5,
      bars:[
        ['Gm',67,0,0,70,0,69],
        ['Eb',67,0,63,0,0,-1],
        ['Bb',65,0,67,70,0,72],
        ['F', 69,0,0,65,0,-1],
        ['Cm',72,0,0,75,74,72],
        ['Gm',70,0,67,0,0,62],
        ['D7',66,0,69,72,0,70],
        ['Gm',67,0,0,0,-1,69],
        ['Bb',70,74,77,0,74,70],
        ['F', 69,72,77,0,75,72],
        ['Gm',74,70,67,69,70,74],
        ['Eb',75,0,0,70,0,-1],
        ['Cm',72,75,79,0,75,72],
        ['Gm',70,0,74,70,0,67],
        ['D7',66,69,72,75,72,69],
        ['D', 74,0,0,-1,62,65],
        ['Gm',67,0,0,70,0,69],
        ['Eb',67,0,63,0,0,-1],
        ['Cm',60,0,63,67,0,70],
        ['D7',69,0,0,66,0,62],
        ['Gm',70,0,0,74,0,70],
        ['Cm',72,0,67,63,0,67],
        ['Eb',70,69,67,63,0,0],
        ['D', 62,0,0,0,-1,0]
      ]
    }
  ];

  const japanScores = [
    { // Hanami Lane · a skipping four in D yo (D E G A B)
      beat:60/110, swing:.52,
      bars:[
        ['jD',69,0,71,74,0,69,67,0],
        ['Em',64,0,67,69,71,0,0,-1],
        ['G', 71,74,76,0,74,0,71,67],
        ['jA',69,0,0,-1,64,0,67,69],
        ['jD',74,0,76,79,0,76,74,0],
        ['jB',71,0,69,67,0,64,62,0],
        ['G', 67,69,71,0,74,71,69,0],
        ['jD',62,0,0,0,-1,0,64,67],
        ['Em',71,0,0,69,67,0,64,0],
        ['G', 67,0,69,71,74,0,0,-1],
        ['jD',76,0,74,69,0,67,69,0],
        ['jA',64,0,0,-1,69,71,74,0],
        ['jB',79,0,0,76,74,0,71,0],
        ['Em',76,0,74,71,67,0,0,-1],
        ['G', 69,71,74,0,71,67,64,0],
        ['jA',69,0,0,0,-1,0,62,64],
        ['jD',69,0,71,74,0,69,67,0],
        ['Em',64,0,67,69,71,0,0,-1],
        ['G', 71,74,76,0,79,76,74,71],
        ['jA',69,0,0,-1,0,64,67,69],
        ['jB',74,0,71,69,0,67,64,0],
        ['G', 67,69,71,0,74,0,76,0],
        ['jA',69,0,74,76,0,71,69,0],
        ['jD',74,0,0,0,-1,0,69,64]
      ]
    },
    { // Moonlit Petals · a rocking six in D hirajoshi (D E F A B-flat)
      beat:60/120, swing:.5,
      bars:[
        ['jD',65,0,64,62,0,69],
        ['Bb',70,0,0,69,0,-1],
        ['jF',65,69,74,0,76,74],
        ['jA',69,0,0,-1,64,65],
        ['jD',69,0,70,74,0,69],
        ['jF',65,0,0,64,0,62],
        ['Bb',58,62,65,69,65,64],
        ['jD',62,0,0,0,-1,69],
        ['jF',74,76,77,0,76,74],
        ['jD',69,0,65,62,0,-1],
        ['Bb',70,74,77,0,74,70],
        ['jA',69,0,0,-1,64,69],
        ['jD',74,0,69,65,69,74],
        ['jF',77,0,76,74,0,69],
        ['Bb',70,69,65,0,62,65],
        ['jA',64,0,0,0,-1,62],
        ['jD',65,0,64,62,0,69],
        ['Bb',70,0,0,69,0,-1],
        ['jF',65,69,74,0,77,76],
        ['jA',74,0,69,64,0,-1],
        ['Bb',70,0,74,77,0,74],
        ['jF',69,0,0,65,0,64],
        ['jA',69,65,64,0,69,64],
        ['jD',62,0,0,0,-1,0]
      ]
    }
  ];

  let scores=parisScores;
  let ctx, musicFader, music, fx, noise, timer, patterns, next, tick=0, bar=0, song=0;
  let musicLevel=.32, fxLevel=.60, foot=0, lastStep=-1, lastClick=-1;
  const hz=n=>440*2**((n-69)/12);
  function bus(volume,output){
    const gain=ctx.createGain();
    gain.gain.value=volume;
    gain.connect(output);
    return gain;
  }
  function connectScore(){
    // Keep already scheduled notes and the room reflection on the old bus
    // during a chapter change. Volume and Foley stay on their own faders.
    music=bus(1,musicFader);
    const keys=bus(1,music),echo=ctx.createDelay(.5);
    echo.delayTime.value=scores===japanScores ? .146 : scores===egyptScores ? .221 : .184;
    keys.connect(echo);
    echo.connect(bus(.14,music));
    patterns.keys=keys;
    next=ctx.currentTime+.04;
  }
  function createGraph(){
    lastStep=lastClick=-1;
    const sum=bus(.85,ctx.destination);
    musicFader=bus(musicLevel,sum);
    fx=bus(fxLevel,sum);
    patterns={};
    connectScore();
    for(const [name,partials] of Object.entries({
      piano:[1,.34,.12,.08,.05,.018], bass:[1,.40,.1,.06],
      wood:[1,.06,.04,.31], bell:[1,.11,.018,.025,.12,.03,.015,.05],
      reed:[1,.22,.32,.10,.03,.12,.04],
      lute:[1,.68,.27,.17,.24,.10,.042,.035],
      flute:[1,.13,.067,.029,.012],
      koto:[1,.52,.16,.04,.19,.11,.03,.07,.013,.02],
      bamboo:[1,.081,.21,.053,.021,.01]
    })){
      patterns[name]=ctx.createPeriodicWave(new Float32Array(partials.length+1),
        new Float32Array([0,...partials]));
    }
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.55),ctx.sampleRate);
    const data=noise.getChannelData(0);
    // Procedural texture uses its own seed and cannot change dice rolls.
    let seed=113;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      data[i]=seed/2147483648-1;
    }
  }
  function voice(src,output,at,length,level,attack){
    const env=bus(0,output);
    src.connect(env);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(level,at+attack);
    env.gain.exponentialRampToValueAtTime(.0001,at+length);
    src.start(at);
    src.stop(at+length+.01);
  }
  function tone(to,at,freq,length,level,wave='piano',end=freq,attack=.006){
    const src=ctx.createOscillator();
    if(patterns[wave])src.setPeriodicWave(patterns[wave]);
    else src.type=wave;
    src.frequency.setValueAtTime(freq,at);
    if(end!==freq)src.frequency.exponentialRampToValueAtTime(end,at+length*.74);
    voice(src,to,at,length,level,attack);
  }
  function brush(to,at,center,length,level,q=.85){
    const src=ctx.createBufferSource(),band=ctx.createBiquadFilter();
    band.type='bandpass';
    band.frequency.value=center;
    band.Q.value=q;
    src.buffer=noise;
    band.connect(to);
    voice(src,band,at,length,level,.002);
  }

  function koto(at,key,length,level){
    // A bright plectrum attack dies away before the open string does.
    const f=hz(key);
    tone(patterns.keys,at,f,length+.58,level,'koto',f,.003);
    tone(patterns.keys,at,f*2.012,.19,level*.31,'triangle',f*2,.002);
    brush(patterns.keys,at,3050,.052,level*.41);
  }
  function bamboo(at,key,length,level){
    const src=ctx.createOscillator(),env=bus(0,patterns.keys);
    const f=hz(key),end=at+length;
    src.setPeriodicWave(patterns.bamboo);
    src.frequency.setValueAtTime(f*.976,at);
    src.frequency.exponentialRampToValueAtTime(f,at+.052);
    // A restrained pitch flutter only on held notes, after the initial breath.
    for(let t=at+.28,dir=1;t<end-.04;t+=.1,dir=-dir){
      src.frequency.linearRampToValueAtTime(f*(1+dir*.004),t);
    }
    src.frequency.linearRampToValueAtTime(f*.992,end);
    src.connect(env);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(level,at+.048);
    env.gain.linearRampToValueAtTime(level*.67,end-.073);
    env.gain.exponentialRampToValueAtTime(.0001,end+.043);
    brush(patterns.keys,at,1840,.25,.028);
    src.start(at);
    src.stop(end+.05);
  }
  function japanTick(at,beat,[root,...keys],pitch,length,section){
    const down=tick===0,mid=tick===(song?3:4);
    // Trade the melody every eight bars; in the reprise, answer in two-bar pairs.
    const wind=section===2 ? bar%4>=2 : song!==section;
    if(pitch>0){
      if(wind)bamboo(at,pitch,length,down?.093:.078);
      else koto(at,pitch,length,down?.182:.154);
    }
    if(down){
      tone(music,at,hz(root),beat*2.6,.164,'bass');
      koto(at+.012,keys[0],beat,.102);
    }
    const pluck=(song ? [-1,1,2,-1,0,1] : [-1,1,-1,2,0,-1,1,2])[tick];
    if(pluck>=0&&(wind||!pitch||tick%2||mid)){
      koto(at+.015,keys[pluck],beat*.68,wind?.083:.062);
    }
    // A muted drum on the strong beats, a higher rim on the offbeat.
    if(down||mid){
      tone(music,at,down?205:249,.20,down?.123:.086,'sine',down?102:135);
      brush(music,at,870,.073,.07);
    }else if(tick===(song?2:6)||tick===2&&bar%2){
      tone(music,at,526,.093,.054,'wood',441);
      brush(music,at,2500,.079,.055);
    }
    if(bar%4===3&&tick===(song?5:7)){
      tone(music,at+beat*.25,314,.115,.073,'sine',190);
    }
  }
  function egyptTick(at,beat,[root,...keys],pitch,length,section){
    const down=tick===0;
    if(pitch>0){
      const f=hz(pitch);
      if(song ? section!==1 : section===1){
        // Flute: a short breath, a small pitch scoop and a held middle.
        const src=ctx.createOscillator(),env=bus(0,patterns.keys);
        src.setPeriodicWave(patterns.flute);
        src.frequency.setValueAtTime(f*.986,at);
        src.frequency.exponentialRampToValueAtTime(f,at+.048);
        src.connect(env);
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(down ? .098 : .08,at+.046);
        env.gain.linearRampToValueAtTime(.055,at+length*.7);
        env.gain.exponentialRampToValueAtTime(.0001,at+length+.09);
        brush(patterns.keys,at,2100,.16,.021);
        src.start(at);
        src.stop(at+length+.1);
      }else{
        // A lightly detuned pair of strings, struck a few milliseconds apart.
        tone(patterns.keys,at,f,.59+length*.73,down ? .16 : .133,'lute');
        tone(patterns.keys,at+.009,f*1.003,.42+length*.65,.067,'lute');
      }
    }
    if(down||tick===(song?3:4)){
      tone(music,at,hz(down?root:root+7),beat*2,down ? .18 : .125,'bass');
    }
    const pluck=(song ? [-1,0,2,-1,1,2] : [-1,0,-1,2,-1,1,2,-1])[tick];
    if(pluck>=0)tone(patterns.keys,at+.013,hz(keys[pluck]),beat*1.25,.081,'lute');

    // Rounded drum strokes and dry rim taps. A short pickup ends each phrase.
    const stroke=(song?'D.tT.t':'DT.TD.T.')[tick];
    if(stroke==='D'){
      tone(music,at,168,.22,.128,'sine',77);
      brush(music,at,680,.08,.087);
    }else if(stroke!=='.'){
      const strength=stroke==='T'?1:.45;
      tone(music,at,432,.14,.061*strength,'wood',329);
      brush(music,at,3320,.108,.118*strength);
    }
    if(bar%4===3&&tick===(song?5:7)){
      brush(music,at+beat*.24,2350,.08,.074);
    }
  }
  function parisTick(at,beat,[root,...keys],pitch,length,section){
    const accent=bar%4===0?1.06:1;
    const lead=song ? (section===1?'piano':'reed') : (section===2?'wood':'piano');
    if(pitch>0){
      const f=hz(pitch);
      const level=(tick%2?.135:.173)*accent;
      tone(patterns.keys,at,f,length*1.3+.19,level,lead,f,song?.028:.007);
      if(tick===0 || (tick===4 && bar%2===0)){
        tone(patterns.keys,at+.006,f*2,.72,.05,'bell');
        tone(patterns.keys,at+.006,f*4.03,.30,.014,'sine');
      }
    }
    if(tick===0 || (!song&&tick===4)){
      tone(music,at,hz(root+(tick===0?0:7)),beat*1.85,.19,'bass');
      tone(music,at,115,.17,.085,'sine',52);
    }
    if(song ? tick===2||tick===4 : tick===2||tick===6||tick===3&&bar%4===1){
      keys.forEach((key,i)=>tone(patterns.keys,at+i*.009,hz(key),beat*1.17,.064,'piano'));
    }
    // Sleigh bells and brushed backbeat.
    if(tick%2===0 || (!song&&bar%2===1)){
      brush(music,at,6900,.095,tick%2?.023:.042);
      if(!tick||tick===4){
        for(const f of [3690,4920,5770])tone(music,at,f,.145,.006,'sine',f*.992);
      }else if(!song&&tick%2===0)brush(music,at,2100,.13,.06);
    }
  }
  // Schedule a fraction of a bar ahead on the audio clock. No rendering loop.
  function playTick(){
    const {beat,swing,bars}=scores[song], [name,...line]=bars[bar];
    const width=i=>beat*(i%2?1-swing:swing);
    let length=width(tick);
    for(let i=tick+1;line[i]===0;i++)length+=width(i);
    const play=scores===japanScores?japanTick:scores===egyptScores?egyptTick:parisTick;
    play(next,beat,chords[name],line[tick],length,Math.floor(bar/8));
    next+=width(tick);
    if(++tick===line.length){
      tick=0;
      if(++bar===bars.length){bar=0;song=(song+1)%scores.length;}
    }
  }
  function pump(){
    if(document.hidden||!musicLevel||!ctx||ctx.state!=='running')return;
    const now=ctx.currentTime;
    if(next<now)next=now+.015;
    while(next<now+.24)playTick();
  }
  function schedule(){
    if(timer){clearInterval(timer);timer=null;}
    if(ctx&&musicLevel&&!document.hidden){
      pump();
      timer=setInterval(pump,85);
    }
  }
  function setChapter(chapter){
    const selected=chapter==='japan'?japanScores:chapter==='egypt'?egyptScores:parisScores;
    if(scores===selected)return;
    scores=selected;
    tick=bar=song=0;
    if(!ctx)return; // Only unlock() can start audio from a user gesture.
    music.gain.setTargetAtTime(0,ctx.currentTime,.012);
    connectScore();
    schedule();
  }
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||document.hidden||(!musicLevel&&!fxLevel))return;
    try{
      if(!ctx){ctx=new Audio();createGraph();}
      if(ctx.state!=='running')ctx.resume().then(pump).catch(()=>{});
      if(!timer&&musicLevel)schedule();
    }catch{
      // Gameplay remains available on devices that deny audio playback.
      ctx=null;
    }
  }
  const clamp=value=>Math.max(0,Math.min(1,Number(value)||0));
  function settings(musicVolume,fxVolume){
    musicLevel=clamp(musicVolume);
    fxLevel=clamp(fxVolume);
    if(!ctx)return;
    musicFader.gain.setTargetAtTime(musicLevel,ctx.currentTime,.012);
    fx.gain.setTargetAtTime(fxLevel,ctx.currentTime,.012);
    if(ctx.state!=='running')unlock();
    schedule();
  }
  function visibility(){
    if(!ctx)return;
    if(document.hidden){
      schedule();
      ctx.suspend().catch(()=>{});
    }else unlock();
  }
  document.addEventListener('visibilitychange',visibility);

  function effect(name){
    if(!ctx||!fxLevel||document.hidden)return;
    const now=ctx.currentTime+.004;
    const note=(delay,freq,length,level,wave,end)=>tone(fx,now+delay,freq,length,level,wave,end);
    const hit=(delay,freq,length,level,q)=>brush(fx,now+delay,freq,length,level,q);
    const chime=(keys,stride=.07,wave='bell',length=.34,level=.17)=>
      keys.forEach((key,i)=>note(i*stride,hz(key),length,level,wave));
    switch(name){
      case 'dice':
        [0,.037,.083,.137,.20,.273,.38].forEach((d,i)=>{
          note(d,i%2?910:680,.061,.17-i*.01,'wood',310);
          hit(d,3800-i*170,.055,.31);
        });
        break;
      case 'step':
        if(now-lastStep<.072)break;
        lastStep=now;
        note(0,foot++%2?296:241,.085,.126,'wood',106);
        hit(0,1220,.045,.14);
        break;
      case 'buy':
        hit(0,1500,.17,.35);chime([76,88,91],.064,'bell',.46);break;
      case 'build':
        for(const d of [0,.111,.216]){
          hit(d,960,.12,.41);note(d,285,.125,.19,'wood',106);
        }
        [.315,.385,.46].forEach((d,i)=>note(d,hz([72,76,84][i]),.41,.17,'bell'));
        break;
      case 'rent':chime([88,95,91,100],.066,'bell',.38,.13);break;
      case 'fee':note(0,526,.32,.22,'reed',168);note(.136,306,.25,.12,'wood',98);break;
      case 'luck':chime([72,76,79,83,86,91,95],.056,'bell',.78,.154);break;
      case 'keeper':
        // A doorstep bell with a warm, answering fifth.
        note(0,hz(67),.71,.12,'piano');
        chime([86,83],.17,'bell',.54,.16);
        note(.17,hz(74),.47,.1,'sine');break;
      case 'upgrade':
        // Two quick timber taps and a little rising flourish.
        note(0,213,.096,.18,'wood',116);note(.09,294,.1,.17,'wood',185);
        [72,76,79,84].forEach((key,i)=>note(.15+.055*i,hz(key),.34,.14,'bell'));
        note(.315,hz(91),.35,.09,'sine');break;
      case 'landmark':
        // A little ribbon-cutting fanfare with a glint of brass.
        chime([67,72,76,79],.082,'reed',.32,.136);
        [60,64,67,72].forEach(key=>note(.36,hz(key),.58,.095,'piano'));
        note(.36,hz(84),.66,.15,'bell');note(.46,hz(91),.5,.09,'bell');break;
      case 'summon':
        // A rising whistle answered by a pair of bright, overlapping bells.
        note(0,hz(66),.24,.09,'sine',hz(86));
        note(.15,hz(86),.60,.14,'bell');
        note(.28,hz(93),.65,.12,'bell');break;
      case 'transfer':
        // A flying parcel and a disappointed squeak on arrival.
        note(0,320,.195,.13,'sine',1030);note(.14,1030,.182,.125,'sine',245);
        hit(.28,660,.09,.33);note(.28,230,.13,.22,'wood',104);
        note(.35,440,.25,.13,'reed',185);break;
      case 'swap':
        // Two marimba phrases trade places, then settle together.
        chime([72,79],.07,'wood',.19,.17);
        note(.18,hz(79),.2,.17,'wood');note(.25,hz(72),.2,.17,'wood');
        [76,84].forEach(key=>note(.34,hz(key),.31,.12,'bell'));break;
      case 'steal':
        // A pocket rustle, a sharp pluck and scampering footsteps.
        hit(0,4400,.17,.29);note(.042,1480,.16,.145,'triangle',396);
        [0,.065,.122,.168].forEach((delay,i)=>
          note(.16+delay,390+i*57,.09,.18-i*.035,'wood',136));
        break;
      case 'jinx':
        [0,.138,.265].forEach((d,i)=>note(d,360-i*52,.21,.20,'reed',150-i*32));
        break;
      case 'jail':
        note(0,548,.29,.18,'reed',880);note(.203,880,.385,.18,'reed',418);break;
      case 'gate':
        hit(0,320,.33,.69);hit(.067,3200,.19,.32);
        [163,418,629,1002].forEach(f=>note(0,f,.48,.102,'triangle'));
        break;
      case 'chance':chime([76,79,84,88],.095,'wood',.55);break;
      case 'fate':chime([78,75,69,66],.091,'reed',.49,.136);break;
      case 'shop':chime([79,84],.12,'bell',.59);break;
      case 'barrier':
        hit(0,1230,.21,.4);note(0,184,.21,.24,'bass',70);
        note(.075,440,.22,.135,'wood',264);break;
      case 'sweep':hit(0,5500,.42,.36);hit(.142,2600,.32,.285);break;
      case 'shield':note(0,560,.41,.135,'sine',1750);chime([76,83],.09,'bell',.56);break;
      case 'taxi':chime([62,66],.016,'reed',.32,.17);note(.185,hz(69),.21,.17,'reed');break;
      case 'reverse':note(0,810,.18,.17,'triangle',260);note(.139,260,.285,.21,'triangle',810);break;
      case 'flight':hit(0,1680,.52,.34);note(0,210,.65,.17,'triangle',1220);break;
      case 'gift':hit(0,4800,.13,.18);chime([72,79,88],.09,'piano',.44);break;
      case 'redlight':chime([71,71],.145,'reed',.155,.155);break;
      case 'star':chime([86,93,98],.048,'bell',.44,.132);break;
      case 'envelope':hit(0,3200,.24,.29);chime([74,81],.067,'wood',.29);break;
      case 'win':
        chime([72,76,79,84,83,84,91],.11,'bell',.72);
        [60,64,67,72].forEach(f=>note(.66,hz(f),.88,.13,'piano'));break;
      case 'lose':chime([71,68,65,62,59,57],.143,'reed',.58,.145);break;
      case 'release':hit(0,3220,.12,.3);chime([67,74,79],.092,'piano',.41,.175);break;
      case 'click':
        if(now-lastClick<.06)break;
        lastClick=now;note(0,692,.074,.11,'wood',508);break;
    }
  }
  window.ParisAudio={unlock,settings,effect,setChapter};
})();
