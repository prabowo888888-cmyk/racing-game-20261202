// Synthesised sound only: no audio files, no network. An engine hum that
// rises with speed, a filtered-noise skid, and beeps for the countdown.
// Everything waits for the first key press or click, as browsers require.

export function createAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let skidSource = null;
  let skidGain = null;
  let enabled = false;

  function ensure() {
    if (ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 60;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc.start();
      const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      skidSource = ctx.createBufferSource();
      skidSource.buffer = buffer;
      skidSource.loop = true;
      const skidFilter = ctx.createBiquadFilter();
      skidFilter.type = 'bandpass';
      skidFilter.frequency.value = 1200;
      skidGain = ctx.createGain();
      skidGain.gain.value = 0;
      skidSource.connect(skidFilter);
      skidFilter.connect(skidGain);
      skidGain.connect(ctx.destination);
      skidSource.start();
      enabled = true;
    } catch {
      enabled = false;
    }
  }

  function beep(freq, when, length) {
    if (!ctx || !enabled) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + length + 0.05);
  }

  return {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    countdownBeep(final) {
      ensure();
      beep(final ? 880 : 440, 0, final ? 0.5 : 0.18);
    },
    update(speed, topSpeed, drifting) {
      if (!ctx || !enabled || !engineOsc) return;
      engineOsc.frequency.value = 55 + (speed / topSpeed) * 165;
      engineGain.gain.value = 0.045 + (speed / topSpeed) * 0.05;
      skidGain.gain.value = drifting ? 0.06 : 0;
    },
    stop() {
      if (engineGain) engineGain.gain.value = 0;
      if (skidGain) skidGain.gain.value = 0;
    },
  };
}
