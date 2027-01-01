// Opt-in tactile PC sound effects synthesized via Web Audio strictly on user gesture.
(() => {
  'use strict';
  let ctx = null, muted = false;
  function getCtx() {
    if (muted) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!ctx || ctx.state === 'closed') ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch { return null; }
  }
  function note(freq, delay, dur, gainPeak = .045, type = 'sine') {
    const ac = getCtx();
    if (!ac) return;
    try {
      const t = ac.currentTime + delay;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainPeak, t + .015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + .02);
    } catch {}
  }
  window.pcAudio = {
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      const audio = document.querySelector('#music audio');
      if (audio) audio.muted = muted;
      return muted;
    },
    click() { note(1400, 0, .025, .028, 'triangle'); },
    eject() {
      note(420, 0, .04, .035, 'square');
      note(210, .045, .08, .025, 'sawtooth');
    },
    degauss() {
      const ac = getCtx();
      if (!ac) return;
      try {
        const t = ac.currentTime;
        const osc = ac.createOscillator(), hum = ac.createOscillator(), g = ac.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(110, t); osc.frequency.exponentialRampToValueAtTime(52, t + .18);
        hum.type = 'sine'; hum.frequency.setValueAtTime(60, t);
        g.gain.setValueAtTime(.08, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + .95);
        osc.connect(g); hum.connect(g); g.connect(ac.destination);
        osc.start(t); hum.start(t);
        osc.stop(t + .98); hum.stop(t + .98);
      } catch {}
    },
    logon() {
      [[523.25, 0, .38], [659.25, .14, .38], [783.99, .28, .45], [1046.5, .44, .65]].forEach(([f, d, l]) => note(f, d, l, .032, 'sine'));
    },
    logoff() {
      [[783.99, 0, .24], [659.25, .12, .24], [523.25, .24, .45]].forEach(([f, d, l]) => note(f, d, l, .028, 'sine'));
    }
  };
})();
