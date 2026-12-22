// Local MP3s and synthesized foley. Game actions never wait for the mixer.
(() => {
  'use strict';
  const root = new URL('audio/', document.currentScript.src);
  const effects = new Set(('divine-shen divine-zi divine-ye divine-su bag bird cancel critical dodge draw earth fire flesh golem guard heal ice jade king level rare ready seal select shade slash1 slash2 slash3 stone thunder twins water wind wolf step leaves coins page door river meow purr').split(' '));
  const levels = { step:.18, leaves:.18, select:.25, page:.24, bag:.37, cancel:.33, ready:.3, river:.22, coins:.35, door:.32, meow:.62, purr:.72 };
  const cache = new Map();
  const playing = new Map();
  let ctx, master, beds, hits, vocals, currentBG, currentVoice;
  let requestedBG = 'off', muted = false, trackTicket = 0, voiceTicket = 0, hidden = document.hidden;
  const bus = (dest, volume) => {
    const node = ctx.createGain();
    node.gain.value = volume;
    node.connect(dest);
    return node;
  };
  function fetchSound(id) {
    if (!cache.has(id)) {
      const file = fetch(new URL(id + '.mp3',root)).then(response => {
        if (!response.ok) throw Error(response.status);
        return response.arrayBuffer();
      }).then(bytes => new Promise((resolve,reject) => ctx.decodeAudioData(bytes,resolve,reject)))
        .catch(() => { cache.delete(id); return null; });
      cache.set(id,file);
    }
    return cache.get(id);
  }
  function playClip(id, data, dest, volume, loop = false) {
    const source = ctx.createBufferSource(), level = bus(dest,loop ? 0 : volume);
    source.buffer = data;
    source.loop = loop;
    source.connect(level);
    if (id === 'leaves' || id === 'step') source.playbackRate.value = .94 + Math.random()*.12;
    if (loop) level.gain.linearRampToValueAtTime(volume,ctx.currentTime + .65);
    source.onended = () => {
      playing.delete(source);
      if (currentVoice?.source === source) currentVoice = null;
      source.disconnect();
      level.disconnect();
    };
    source.start();
    const clip = {source,level};
    if (!loop) playing.set(source,clip);
    return clip;
  }
  function fade(clip,duration) {
    if (!clip) return;
    const now = ctx.currentTime, gain = clip.level.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value,now);
    gain.linearRampToValueAtTime(0,now+duration);
    clip.source.stop(now+duration);
  }
  // A short hammer impact and independently decaying, inharmonic steel modes.
  // Synthesize one mono sample on first approach and vary its pitch per blow.
  function anvilSample() {
    const rate = 24000, buffer = ctx.createBuffer(1,rate*.7,rate);
    const data = buffer.getChannelData(0);
    const modes = [[178,.31,.028],[536,.2,.067],[1183,.21,.11],
      [1857,.16,.15],[1870,.078,.13],[3011,.085,.065],[4804,.055,.027]];
    for (let i=0;i<data.length;i++) {
      const t = i/rate;
      let v = (Math.random()-.5)*.55*Math.exp(-t/.008);
      for (const [hz,amount,decay] of modes)
        v += amount*Math.sin(2*Math.PI*hz*t)*Math.exp(-t/decay);
      data[i] = v*Math.min(1,t*1800,(.7-t)*40);
    }
    return buffer;
  }
  let anvil, forgeBus, nextBlow = 0, blow = 0, proximity = 0;
  // The exploration loop supplies distance gain. No timers survive a scene change.
  function forge(strength) {
    if (!ctx || muted || hidden || ctx.state !== 'running') return;
    const gain = requestedBG === 'town' && strength>0 ? Math.min(1,strength) : 0;
    if (!gain && !proximity) return;
    if (!anvil) {
      anvil = anvilSample();
      forgeBus = bus(hits,gain);
    }
    const now = ctx.currentTime;
    if (gain !== proximity) {
      forgeBus.gain.setTargetAtTime(gain,now,.034);
      proximity = gain;
    }
    if (!gain) { nextBlow = blow = 0; return; }
    if (now < nextBlow) return;
    const clip = playClip('anvil',anvil,forgeBus,[.66,.46,.61][blow]);
    clip.source.playbackRate.value = .96 + Math.random()*.08;
    nextBlow = now + [.39,.62,1.95][blow] + Math.random()*(blow===2 ? 1.2 : .09);
    blow = (blow+1)%3;
  }
  async function switchBG() {
    const ticket = ++trackTicket, id = requestedBG;
    if (!ctx || muted || hidden || currentBG?.id === id) return;
    const data = id === 'off' ? null : await fetchSound(id);
    if (ticket !== trackTicket || muted || hidden) return;
    fade(currentBG,.44);
    currentBG = data ? {...playClip(id,data,beds,id === 'woods' ? .65 : 1,true),id} : null;
  }
  function bg(id) {
    if (!['town','woods','battle','off'].includes(id)) return;
    requestedBG = id;
    if (id !== 'town') forge(0);
    switchBG().catch(()=>{});
  }
  function unlock() {
    if (muted || hidden) return;
    try {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ctx = new Context();
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.ratio.value = 10;
        limiter.connect(ctx.destination);
        master = bus(limiter,.87);
        beds = bus(master,.32);
        hits = bus(master,.68);
        vocals = bus(master,.68);
      }
      if (ctx.state !== 'running') ctx.resume().catch(()=>{});
      if (currentBG?.id !== requestedBG) bg(requestedBG);
    } catch (_) { /* Audio is optional on restricted browsers. */ }
  }
  function pause() {
    ++voiceTicket;
    ++trackTicket;
    if (!ctx) return;
    for (const source of playing.keys()) source.stop();
    playing.clear();
    currentVoice = null;
    nextBlow = blow = proximity = 0;
    if (forgeBus) {
      forgeBus.gain.cancelScheduledValues(ctx.currentTime);
      forgeBus.gain.value = 0;
    }
    ctx.suspend().catch(()=>{});
  }
  function mute(value) {
    const wasMuted = muted;
    muted = Boolean(value);
    if (muted) pause();
    else if (ctx || wasMuted) unlock();
  }
  function emit(id,isVoice) {
    if (!ctx || muted || hidden) return;
    const serial = isVoice ? ++voiceTicket : null, start = performance.now();
    fetchSound(id).then(data => {
      if (!data || muted || hidden || performance.now()-start > (isVoice ? 1350 : 640)) return;
      if (isVoice) {
        if (serial !== voiceTicket) return;
        fade(currentVoice,.04);
        currentVoice = playClip(id,data,vocals,1);
      } else {
        // If the player speeds through a sequence, give the new cue priority
        // over the reverb tail of an older effect, leaving dialogue intact.
        if (playing.size >= 10) {
          for (const clip of playing.values()) {
            if (clip === currentVoice) continue;
            playing.delete(clip.source);
            fade(clip,.018);
            break;
          }
        }
        playClip(id,data,hits,levels[id] ?? .75);
      }
    }).catch(()=>{});
  }
  function prepare(ids) {
    if(ctx&&!muted&&!hidden)for(const id of ids)if(effects.has(id))fetchSound(id);
  }
  function play(id) { if (effects.has(id)) emit(id,false); }
  function voice(who, cue) {
    if (['shen','zi','su','ye'].includes(who) && ['attack','hurt','heavy','pant','laugh','sob','cry'].includes(cue))
      emit('voice/'+who+'-'+cue,true);
  }
  document.addEventListener('visibilitychange',() => {
    hidden = document.hidden;
    if (hidden) pause();
    else if (ctx) unlock();
  });
  window.addEventListener('pageshow',() => { if (ctx) unlock(); });
  window.Sound = Object.freeze({unlock, mute, bg, prepare, play, voice, forge});
})();
