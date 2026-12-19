// Synthesized Web Audio: room tone, ratchet clatter, wind. No samples.

export class Sound {
  constructor() { this.ctx = null; this.on = false; }

  start() {
    if (this.ctx) { this.setOn(true); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);

    // noise buffers
    const len = ctx.sampleRate * 3;
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const brown = ctx.createBuffer(1, len, ctx.sampleRate);
    const w = white.getChannelData(0), b = brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const n = Math.random() * 2 - 1;
      w[i] = n; last = (last + 0.02 * n) / 1.02; b[i] = last * 3.2;
    }
    this.white = white;
    const loop = buf => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };

    // room tone: low brown noise and two slow-beating sines
    const toneLP = ctx.createBiquadFilter(); toneLP.type = 'lowpass'; toneLP.frequency.value = 190;
    this.tone = ctx.createGain(); this.tone.gain.value = 0.5;
    loop(brown).connect(toneLP).connect(this.tone).connect(this.master);
    for (const [f, g] of [[46, 0.05], [69.4, 0.028], [92.6, 0.012]]) {
      const o = ctx.createOscillator(); o.frequency.value = f;
      const og = ctx.createGain(); og.gain.value = g;
      o.connect(og).connect(this.tone); o.start();
    }

    // wind: band-passed noise, opened by speed
    this.windBP = ctx.createBiquadFilter(); this.windBP.type = 'bandpass'; this.windBP.frequency.value = 320; this.windBP.Q.value = 0.7;
    this.wind = ctx.createGain(); this.wind.gain.value = 0;
    loop(white).connect(this.windBP).connect(this.wind).connect(this.master);

    this.setOn(true);
  }

  setOn(on) {
    this.on = on;
    if (!this.ctx) return;
    if (on && this.ctx.state === 'suspended') this.ctx.resume();
    this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.15);
  }

  // speed 0..1, height 0..1 (1 = far above the well)
  update(speed, height) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    this.wind.gain.setTargetAtTime(0.012 + 0.2 * speed + 0.07 * height, t, 0.12);
    this.windBP.frequency.setTargetAtTime(280 + 1500 * speed + 500 * height, t, 0.15);
    this.tone.gain.setTargetAtTime(0.5 * (1 - 0.75 * height), t, 0.3);
  }

  // one pawl of the ratchet. heavy = the big screen's crank
  click(strength = 0.5, heavy = false) {
    if (!this.ctx || !this.on) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.white;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = (heavy ? 1100 : 2600) * (0.85 + Math.random() * 0.3); bp.Q.value = heavy ? 4 : 7;
    const g = ctx.createGain();
    const peak = (heavy ? 0.5 : 0.22) * strength;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0008, t + (heavy ? 0.07 : 0.035));
    src.connect(bp).connect(g).connect(this.master);
    src.start(t, Math.random() * 2, 0.1);
    const o = ctx.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(heavy ? 310 : 860, t); o.frequency.exponentialRampToValueAtTime(heavy ? 140 : 420, t + 0.04);
    const og = ctx.createGain(); og.gain.setValueAtTime(peak * 0.5, t); og.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
    o.connect(og).connect(this.master); o.start(t); o.stop(t + 0.06);
  }
}
