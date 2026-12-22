// One-shot cues. Only accepted actions play a note, never a render or restore.
const StarChimes = (() => {
  'use strict';
  const button = document.querySelector('#sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  const sources = new Set();
  let ctx;
  let enabled = true;
  button.hidden = !Audio;

  function stop() {
    for (const tone of sources) {
      tone.disconnect();
      tone.stop();
    }
    sources.clear();
  }

  function play(notes) {
    if (!Audio || !enabled || document.hidden) return;
    try {
      if (!ctx) ctx = new Audio();
      if (ctx.state !== 'running') ctx.resume().catch(stop);
      const now = ctx.currentTime;
      for (const [hz, delay, duration] of notes) {
        const start = now + delay;
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        tone.frequency.value = hz;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.085, start + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        tone.connect(gain).connect(ctx.destination);
        tone.onended = () => sources.delete(tone);
        tone.start(start);
        sources.add(tone);
        tone.stop(start + duration);
      }
    } catch {
      // Audio restrictions in an embedded browser must not block the next round.
      stop();
    }
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    if (enabled) play([[784, 0, .24]]);
    else stop();
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  return {
    start: () => play([[392, 0, .32], [587.33, .095, .36]]),
    // Use the round number only. Neither the guess nor the truth affects a cue.
    pick: round => play([[[523.25, 587.33, 659.25, 784][round], 0, .25]]),
    reveal: () => play([[392, .07, .58], [587.33, .16, .62], [987.77, .26, .64], [1174.66, .37, .72]]),
    poem: () => play([[1174.66, 0, .33], [987.77, .09, .35], [784, .18, .44]]),
    votes: () => play([[493.88, 0, .16], [659.25, .06, .25]]),
    reset: () => { stop(); play([[392, 0, .26]]); },
  };
})();
