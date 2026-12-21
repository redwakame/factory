// Local MP3 sources only. Game actions never wait for the mixer.
(() => {
  'use strict';
  const root = new URL('audio/', document.currentScript.src);
  const effects = new Set(('bag bird cancel critical dodge draw earth fire flesh golem guard heal ice jade king level rare ready seal select shade slash1 slash2 slash3 stone thunder twins water wind wolf step leaves coins page door river').split(' '));
  const levels = { step:.18, leaves:.18, select:.25, page:.24, bag:.37, cancel:.33, ready:.3, river:.22, coins:.35, door:.32 };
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
  window.Sound = Object.freeze({unlock, mute, bg, play, voice});
})();
