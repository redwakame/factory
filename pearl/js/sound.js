// One small bank of synthesized sounds. No AudioContext until the first gesture.
window.PearlSound = (() => {
  'use strict';
  let ctx, output, spray, muted = false;

  function unlock() {
    if (muted) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        output = ctx.createGain();
        output.gain.value = .7;
        output.connect(ctx.destination);
        spray = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .7), ctx.sampleRate);
        const samples = spray.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch {
      ctx = null; // Audio is optional on locked-down devices.
    }
  }

  function mute(value) {
    muted = Boolean(value);
    if (ctx && ctx.state !== 'closed') {
      output.gain.setTargetAtTime(muted ? 0 : .7, ctx.currentTime, .006);
    }
  }

  function play(key) {
    if (!ctx || ctx.state === 'closed' || muted || document.hidden) return;
    const now = ctx.currentTime + .006;
    function voice(at, duration, peak, attack) {
      const v = ctx.createGain();
      v.gain.setValueAtTime(0, at);
      v.gain.linearRampToValueAtTime(peak, at + attack);
      v.gain.exponentialRampToValueAtTime(.0001, at + duration);
      v.connect(output);
      return v;
    }

    function tone(delay, hz, duration, peak, end = hz, type = 'sine') {
      const start = now + delay;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(hz, start);
      osc.frequency.exponentialRampToValueAtTime(end, start + duration * .6);
      osc.connect(voice(start, duration, peak, .005));
      osc.start(start);
      osc.stop(start + duration);
    }

    function water(delay, hz, end, duration, peak, attack) {
      const start = now + delay;
      const source = ctx.createBufferSource();
      source.buffer = spray;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(hz, start);
      band.frequency.exponentialRampToValueAtTime(end, start + duration);
      source.connect(band).connect(voice(start, duration, peak, attack));
      source.start(start);
      source.stop(start + duration);
    }

    switch (key) {
      case 'select':
        tone(0, 540, .09, .10, 730);
        break;
      case 'crack':
        // Two dry, brittle attacks, then the lower resonance of the hinge.
        for (const delay of [0, .063]) {
          water(delay, 4100, 1150, .082, .36, .001);
          tone(delay, 820, .068, .13, 152, 'triangle');
        }
        tone(.065, 210, .21, .15, 103);
        break;
      case 'splash':
        water(0, 1100, 5700, .66, .35, .047);
        water(.065, 3100, 550, .49, .22, .018);
        [330, 550, 420, 680, 900].forEach((f, i) =>
          tone(.04 + .055 * i, f, .13, .078, f * 1.8));
        break;
      case 'coin':
        tone(0, 1318.5, .19, .12);
        tone(.072, 1975.5, .39, .10);
        break;
      case 'shine':
      case 'legend': {
        const legend = key === 'legend';
        const notes = legend ? [293.66, 440, 554.37, 659.25, 880, 1108.73, 1318.5]
                             : [587.33, 880, 1108.73, 1318.5];
        notes.forEach((f, i) => {
          tone(i * .093, f, legend ? 1.65 : 1, .107);
          tone(i * .093, f * 2.01, .55, .024);
        });
        if (legend) tone(.12, 146.83, 2, .11);
        break;
      }
    }
  }
  return { unlock, mute, play };
})();
