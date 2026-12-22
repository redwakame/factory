/* Shape Alive · A Slice for Two. Original music and foley, all Web Audio. */
(() => {
  'use strict';

  // One bar of 6/8 per row. The courier and the echo share a 15-second
  // phrase, with the second scooter answering on a little accordion.
  const tune = [
    ['C',  76, 79, 81, 79,  0, 76],
    ['G',  74,  0, 71, 74,  0,  0],
    ['Am', 72, 76, 79, 81,  0, 76],
    ['F',  77,  0, 76, 72,  0,  0],
    ['C',  76, 79, 81, 84,  0, 83],
    ['Dm', 81,  0, 77, 74,  0, 77],
    ['G',  79,  0, 74, 71, 74, 77],
    ['C',  76,  0, 72,  0,  0,  0],
    ['F',  69, 72, 77, 81,  0, 79],
    ['Fm', 80,  0, 77, 75,  0, 72],
    ['G',  71, 74, 77, 79,  0, 71],
    ['C',  72,  0,  0,  0, 67, 71]
  ];
  const harmony = {
    C:[48,55,60,64], G:[43,55,59,62], Am:[45,57,60,64],
    F:[41,53,57,60], Dm:[38,53,57,62], Fm:[41,53,56,60]
  };
  // Seconds per eighth, lead instrument, overall intensity.
  const score = {
    ready:  [.265, 'felt', .74],
    record: [15/72, 'pluck', 1],
    echo:   [15/72, 'pluck', .95],
    photo:  [.32, 'toy', .50],
    bench:  [.28, 'felt', .65],
    replay: [15/72, 'reed', .88],
    win:    [.215, 'toy', .90]
  };
  const hz = n => 440 * 2 ** ((n-69)/12);
  let ctx, master, music, fx, noise, timer, next, step=0;
  let current='ready', paused=false, muted=false, active=false, failed=false;
  const waves={}, playing=new Map();

  function bus(output, level) {
    const g=ctx.createGain();
    g.gain.value=level;
    g.connect(output);
    return g;
  }
  function init(Audio) {
    ctx=new Audio();
    master=bus(ctx.destination,0);
    music=bus(master,.28);
    fx=bus(master,.72);
    const partials={
      pluck:[1,.5,.15,.10,.18,.05], felt:[1,.28,.08,.032],
      reed:[1,.32,.24,.12,.05], toy:[1,.08,.01,.22,.025,.02,.065]
    };
    for(const [name,coeff] of Object.entries(partials)) {
      waves[name]=ctx.createPeriodicWave(new Float32Array(coeff.length+1),
        new Float32Array([0,...coeff]));
    }
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.65),ctx.sampleRate);
    const data=noise.getChannelData(0);
    let seed=94;
    for(let i=0;i<data.length;i++) {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      data[i]=seed/2147483648-1;
    }
  }
  function voice(source,output,at,duration,gain,attack,filter) {
    const env=bus(output,0);
    if(filter) {source.connect(filter); filter.connect(env);}
    else source.connect(env);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(gain,at+attack);
    env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    source.onended=()=>playing.delete(source);
    playing.set(source,output);
    source.start(at);
    source.stop(at+duration+.01);
  }
  function tone(output,at,f,duration,gain,shape,end=f) {
    const source=ctx.createOscillator();
    if(waves[shape]) source.setPeriodicWave(waves[shape]);
    else source.type=shape;
    source.frequency.setValueAtTime(f,at);
    if(end!==f) source.frequency.exponentialRampToValueAtTime(end,at+duration*.72);
    voice(source,output,at,duration,gain,shape==='reed' ? .032 : .005);
  }
  function rustle(at,f,duration,gain) {
    const source=ctx.createBufferSource(),band=ctx.createBiquadFilter();
    source.buffer=noise;
    band.type='bandpass';
    band.frequency.value=f;
    band.Q.value=.76;
    voice(source,fx,at,duration,gain,.002,band);
  }
  function stopNotes(channel) {
    for(const [source,out] of playing) {
      if(channel && out!==channel) continue;
      try {source.stop();} catch { /* Already ended. */ }
      playing.delete(source);
    }
  }
  function beat() {
    const [slot,instrument,level]=score[current];
    const i=step%6, bar=Math.floor(step/6), row=tune[bar], chord=harmony[row[0]];
    const note=(pitch,len,vol,wave,offset=0)=>
      tone(music,next+offset,hz(pitch),len,vol*level,wave);
    const quiet=current==='photo' || current==='bench';
    if(i===0 || i===3) note(chord[0]+(i?7:0),slot*3.4,.14,'felt');
    if(i===1 || i===4) {
      note(chord[i===1?1:2],slot*2.5,.072,'pluck');
      note(chord[3],slot*2.3,.050,'pluck',.014);
    }
    const pitch=row[i+1];
    if(pitch && (!quiet || i%3===0 || bar%4===3)) {
      const length=row[i+2] ? slot*1.9 : slot*3.4;
      note(pitch,length,.13,instrument);
      if(current==='win' && i===0) note(pitch+12,.55,.048,'toy',.025);
    }
    if(current==='echo' && i>=3 && row[i-2]) note(row[i-2]-12,slot*2.2,.081,'reed');
    if(current==='replay' && i===5) note(69,.075,.042,'toy');
    step=(step+1)%(tune.length*6);
    next+=slot;
  }
  function pump() {
    if(!active || ctx.state!=='running') return;
    try {
      const now=ctx.currentTime;
      if(next<now) next=now+.015;
      while(next<now+.14) beat();
    } catch {disable();}
  }
  function disable() {
    failed=true;
    active=false;
    clearInterval(timer);
    stopNotes();
    try {ctx?.close()?.catch(()=>{});} catch { /* Audio unavailable. */ }
  }
  function sync() {
    if(!ctx || failed) return;
    try {
      const audible=!muted && !paused && !document.hidden;
      if(audible!==active) {
        active=audible;
        master.gain.value=active ? .85 : 0;
        if(!active) {
          clearInterval(timer);
          stopNotes();
          ctx.suspend()?.catch(()=>{});
          return;
        }
        next=ctx.currentTime+.04;
        timer=setInterval(pump,60);
      }
      if(!active) return;
      if(ctx.state!=='running') ctx.resume()?.then(pump).catch(()=>{});
      else pump();
    } catch {disable();}
  }
  function unlock() {
    if(failed || document.hidden || muted || paused) return;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      if(!ctx) init(Audio);
      sync();
    } catch {disable();}
  }
  function scene(name) {
    if(name!=='pause' && !Object.prototype.hasOwnProperty.call(score,name)) return;
    paused=name==='pause';
    if(!paused && name!==current) {
      current=name;
      step=0;
      stopNotes(music);
      if(ctx) next=ctx.currentTime+.065;
    }
    sync();
  }
  function mute(value) {
    muted=!!value;
    sync();
  }
  document.addEventListener('visibilitychange',sync);

  function play(key) {
    if(!active || document.hidden) return;
    try {
      const t=ctx.currentTime+.004;
      const ping=(delay,f,len,vol,wave='toy',end=f)=>tone(fx,t+delay,f,len,vol,wave,end);
      const phrase=(notes,spacing,voice='toy')=>
        notes.forEach((n,i)=>ping(i*spacing,hz(n),.39,.14,voice));
      switch(key) {
        case 'click': ping(0,830,.068,.106,'felt',450); break;
        case 'go':
          phrase([67,72,76,79],.069,'pluck');
          ping(.06,87,.42,.12,'triangle',192); break;
        case 'bell':
          for(const d of [0,.143]) {
            ping(d,1047,.65,.103,'sine');
            ping(d,1604,.38,.068,'sine');
            ping(d,2930,.16,.028,'sine');
          }
          break;
        case 'flip':
          rustle(t,1560,.19,.24);
          ping(0,236,.19,.118,'triangle',812);
          ping(.122,520,.155,.092,'pluck',266); break;
        case 'snap': // Two shutter blades and a glint.
          for(const d of [0,.062]) {
            rustle(t+d,3230,.068,.38);
            ping(d,536,.062,.172,'pluck',181);
          }
          ping(.087,1568,.25,.067,'sine'); break;
        case 'splash':
          rustle(t,1030,.52,.44);
          rustle(t+.08,3240,.47,.21);
          [302,516,380,685].forEach((f,i)=>ping(i*.079,f,.148,.122,'sine',f*1.9)); break;
        case 'slide':
          rustle(t,2260,.25,.112);
          ping(0,866,.31,.096,'sine',251); break;
        case 'bump':
          ping(0,148,.22,.23,'felt',62);
          ping(.026,302,.218,.17,'pluck',112);
          ping(.118,187,.18,.093,'sine',323); break;
        case 'attach':
          ping(0,524,.092,.19,'pluck',234);
          phrase([76,83],.054); break;
        case 'undo': phrase([74,67],.069,'felt'); break;
        case 'wrong':
          ping(0,370,.18,.124,'reed',313);
          ping(.139,294,.29,.137,'reed',186); break;
        case 'success':
          phrase([67,72,76,79,81,84],.084);
          [60,67,76].forEach(n=>ping(.426,hz(n),.88,.089,'pluck'));
          ping(.47,hz(91),.84,.071,'sine'); break;
      }
    } catch {disable();}
  }
  window.PizzaSound={unlock,mute,scene,play};
})();
