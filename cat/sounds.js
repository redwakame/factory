// Call the cues from a tap or key press. Loading a saved reading stays silent.
export function makeSounds() {
  let context, noise;
  const active = new Set();

  function stop() {
    for (const source of active) {
      source.disconnect();
      source.stop();
    }
    active.clear();
  }

  function play(cue) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) context = new Audio();
      if (context.state !== 'running') context.resume().catch(stop);
      cue(context.currentTime);
    } catch {
      // An embedded browser may block sound. Drawing a card still works.
      stop();
    }
  }

  function strike(source, at, length, volume, filter) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    if (filter) source.connect(filter).connect(gain);
    else source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => active.delete(source);
    source.start(at);
    active.add(source);
    source.stop(at + length);
  }

  function bell(at, hz, length) {
    for (const harmonic of [1, 2.01]) {
      const tone = context.createOscillator();
      tone.frequency.value = hz * harmonic;
      strike(tone, at, length / harmonic, harmonic === 1 ? .075 : .018);
    }
  }

  function paper(at, hz, length) {
    if (!noise) {
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * .3), context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const rustle = context.createBufferSource();
    rustle.buffer = noise;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(hz, at);
    band.frequency.exponentialRampToValueAtTime(hz * .38, at + length);
    strike(rustle, at, length, .19, band);
  }

  return {
    select: () => play(t => {
      bell(t, 784, .25);
      bell(t + .075, 1046.5, .34);
    }),
    shuffle: () => play(t => {
      // Match the three sweeps of the deck, each lasting 520 ms.
      for (const beat of [t + .14, t + .66, t + 1.18]) {
        paper(beat, 2800, .14);
        paper(beat + .055, 1950, .12);
        paper(beat + .125, 1350, .13);
      }
    }),
    draw: () => play(t => {
      paper(t, 1200, .1);
      paper(t + .32, 3500, .29);
      // The illustrated side becomes visible 610 ms into the flip.
      bell(t + .61, 659.25, .4);
      bell(t + .705, 784, .42);
      bell(t + .8, 1046.5, .48);
    }),
    stop
  };
}
