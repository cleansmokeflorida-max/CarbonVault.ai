/** Generated ambience and UI tones. No sample files. Stays silent until a gesture. */
export function createAudio() {
  let ctx, master, noise;
  const muteBtn = document.querySelector("#mute");
  let muted = true;
  let primed = false;

  function context() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = "lowpass";
    bedFilter.frequency.value = 140;
    const bed = ctx.createGain();
    bed.gain.value = 0.2;
    src.connect(bedFilter);
    bedFilter.connect(bed);
    bed.connect(master);
    const drone = ctx.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 55;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.035;
    drone.connect(droneGain);
    droneGain.connect(master);
    src.start();
    drone.start();
    return ctx;
  }

  function paint() {
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.06);
    if (muteBtn) {
      muteBtn.setAttribute("aria-pressed", String(!muted));
      muteBtn.textContent = muted ? "Sound off" : "Sound on";
    }
  }

  function prime() {
    const c = context();
    if (!c) return;
    if (c.state === "suspended") c.resume();
    if (!primed) {
      primed = true;
      muted = false;
      paint();
    }
  }

  const onDown = (e) => {
    if (e.target && e.target.closest && e.target.closest("#mute")) return;
    prime();
    removeEventListener("pointerdown", onDown);
  };
  addEventListener("pointerdown", onDown);

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      const c = context();
      if (!c) return;
      if (c.state === "suspended") c.resume();
      primed = true;
      muted = !muted;
      paint();
    });
  }

  function burst(freq, q, dur, gain) {
    const c = context();
    if (!c || muted || !noise) return;
    const src = c.createBufferSource();
    src.buffer = noise;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start();
    src.stop(c.currentTime + dur);
  }

  function tone(freq, dur, type, gain) {
    const c = context();
    if (!c || muted) return;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.45), c.currentTime + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(g);
    g.connect(master);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  return {
    tick() { burst(1900, 9, 0.035, 0.18); },
    bolt() { tone(196, 0.16, "triangle", 0.1); burst(520, 1.4, 0.12, 0.12); },
    whoosh() { burst(360, 0.6, 0.5, 0.22); },
  };
}
