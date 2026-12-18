import { TECH_SESH_LABEL } from "/brand.js";

const COUNT = 90;
const reduced = document.documentElement.classList.contains("rm");
const film = document.querySelector("#film");
const stage = document.querySelector(".stage");
const canvas = document.querySelector("#view");
const ctx = canvas.getContext("2d", { alpha: false });
const clip = document.querySelector("#clip");
const wheel = document.querySelector("#wheel");
const rotor = wheel.querySelector(".rotor");
const controls = document.querySelector(".controls");
const hub = document.querySelector("#hub");
const card = document.querySelector("#card");
const headline = document.querySelector("#headline");
const sub = document.querySelector("#sub");
const kicker = document.querySelector("#kicker");
const copy = document.querySelector(".copy");
const muteBtn = document.querySelector("#mute");

const frames = new Array(COUNT);
let target = 0;
let shown = 0;
let mode = "scrub";
let ignoreScroll = 0;
let whooshed = false;
let raf = 0;
let audioCtx;
let master;
let noise;
let muted = true;
let primed = false;

const rooms = {
  smoke: {
    title: "Smoke Sesh",
    kicker: "Lounge",
    copy: "Dark wood, red leather, a quiet room. Chat and posting are not live.",
    clip: "/cine/smoke.mp4",
    still: "/cine/smoke.webp",
    href: "/smoke-sesh",
    link: "Open Smoke Sesh",
  },
  tech: {
    title: TECH_SESH_LABEL,
    kicker: "Separate desk",
    copy: "A server room of its own. No shared account with the vault.",
    clip: "/cine/tech.mp4",
    still: "/cine/tech.webp",
    href: "/tech-sesh",
    link: "Open " + TECH_SESH_LABEL,
  },
  street: {
    title: "Streetz Sesh",
    kicker: "The street",
    copy: "Dusk, neon, and the court. This wing plays here on the tour.",
    clip: "/cine/street.mp4",
    still: "/cine/street.webp",
    href: "/collection",
    link: "Open the collection",
  },
  seven: {
    title: "Smoked 7v7",
    kicker: "Preview lobby",
    copy: "Home and away. Assemble crew on the field page does not send an invite.",
    clip: "",
    still: "/cine/hub.webp",
    href: "/smoked-7v7/video-game",
    link: "Enter the field",
    extra: "/smoked-7v7/card-game",
    extraLabel: "Card game",
  },
};

document.querySelectorAll("[data-tech-label]").forEach((el) => { el.textContent = TECH_SESH_LABEL; });

function clamp(v, a = 0, b = 1) { return Math.min(b, Math.max(a, v)); }
function pulse(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch { /* iOS has no vibrate */ }
}

function context() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  master = audioCtx.createGain();
  master.gain.value = 0;
  master.connect(audioCtx.destination);
  const len = audioCtx.sampleRate;
  noise = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return audioCtx;
}
function paintMute() {
  muteBtn.textContent = muted ? "Sound off" : "Sound on";
  muteBtn.setAttribute("aria-pressed", String(!muted));
  if (master && audioCtx) master.gain.setTargetAtTime(muted ? 0 : 0.4, audioCtx.currentTime, 0.05);
}
function prime() {
  const c = context();
  if (!c) return;
  if (c.state === "suspended") c.resume();
  if (!primed) { primed = true; muted = false; paintMute(); }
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
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start();
  src.stop(c.currentTime + dur);
}
function tickSound() { burst(1700, 8, 0.03, 0.16); }
function whoosh() { burst(320, 0.55, 0.45, 0.22); pulse([18, 24, 18]); }

function sizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const r = stage.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(r.width * dpr));
  canvas.height = Math.max(1, Math.round(r.height * dpr));
}
function drawCover(img) {
  if (!img) return;
  const cw = canvas.width;
  const ch = canvas.height;
  const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
}
function nearest(index) {
  for (let d = 0; d < COUNT; d++) {
    if (frames[index - d]) return frames[index - d];
    if (frames[index + d]) return frames[index + d];
  }
  return null;
}
function drawFrame(p) {
  const index = Math.round(clamp(p) * (COUNT - 1));
  drawCover(nearest(index));
}

function loadFrame(i) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => { frames[i] = img; if (i === 0 || Math.round(shown * (COUNT - 1)) === i) drawFrame(shown); resolve(); };
    img.onerror = () => resolve();
    img.src = `/cine/door/${String(i).padStart(3, "0")}.webp`;
  });
}
async function loadAll() {
  await loadFrame(0);
  let next = 1;
  const pump = async () => {
    while (next < COUNT) {
      const i = next++;
      await loadFrame(i);
    }
  };
  await Promise.all([pump(), pump(), pump(), pump()]);
}

function readScroll() {
  const max = Math.max(1, film.offsetHeight - innerHeight);
  return clamp(-film.getBoundingClientRect().top / max);
}
function writeScroll() {
  if (reduced) return;
  ignoreScroll = 2;
  const max = Math.max(1, film.offsetHeight - innerHeight);
  window.scrollTo(0, film.offsetTop + target * max);
}
function setTarget(p, fromScroll) {
  target = clamp(p);
  if (target >= 0.97) target = 1;
  rotor.style.transform = `rotate(${target * 360}deg)`;
  wheel.setAttribute("aria-valuenow", String(Math.round(target * 100)));
  if (!fromScroll) writeScroll();
  wake();
}

const beats = [
  { at: 0.08, k: "Vault", h: "Turn the wheel", s: "Six bolts. One motion." },
  { at: 0.46, k: "The door", h: "Six bolts. One motion.", s: "Scroll, drag, or open." },
  { at: 0.82, k: "The strand", h: "Enter the Strand", s: "The door opens onto the helix." },
];
function paintCopy(p) {
  let best = beats[0];
  let dist = 99;
  for (const beat of beats) {
    const d = Math.abs(p - beat.at);
    if (d < dist) { dist = d; best = beat; }
  }
  if (headline.textContent !== best.h) {
    kicker.textContent = best.k;
    headline.textContent = best.h;
    sub.textContent = best.s;
  }
  const fade = p > 0.9 ? clamp(1 - (p - 0.9) / 0.1) : 1;
  copy.style.opacity = String(fade);
  copy.style.transform = `translateY(${(1 - fade) * -12}px)`;
}

function showHub(on) {
  hub.hidden = !on;
  controls.classList.toggle("is-hidden", on || mode === "room");
  if (on && !card.hidden) card.hidden = true;
}
async function playClip(src, loop) {
  clip.classList.add("show");
  clip.loop = loop;
  if (clip.getAttribute("src") !== src) {
    clip.src = src;
    clip.load();
  }
  try { await clip.play(); } catch { /* gesture may be required; the still stays up */ }
}
function enterHub() {
  if (mode === "room") return;
  mode = "hub";
  showHub(true);
  if (reduced) {
    const img = new Image();
    img.onload = () => drawCover(img);
    img.src = "/cine/hub.webp";
    return;
  }
  playClip("/cine/hub.mp4", true);
  if (!whooshed) { whooshed = true; whoosh(); }
}
function leaveHubToScrub() {
  mode = "scrub";
  showHub(false);
  card.hidden = true;
  clip.classList.remove("show");
  clip.pause();
  whooshed = target >= 1;
}

function openRoom(id) {
  const room = rooms[id];
  if (!room) return;
  mode = "room";
  showHub(false);
  card.hidden = false;
  document.querySelector("#card-kicker").textContent = room.kicker;
  document.querySelector("#card-title").textContent = room.title;
  document.querySelector("#card-copy").textContent = room.copy;
  const link = document.querySelector("#card-link");
  link.href = room.href;
  link.textContent = room.link;
  const extra = document.querySelector("#card-extra");
  if (room.extra) {
    extra.hidden = false;
    extra.href = room.extra;
    extra.textContent = room.extraLabel;
  } else extra.hidden = true;
  pulse(12);
  if (reduced || !room.clip) {
    const img = new Image();
    img.onload = () => { clip.classList.remove("show"); drawCover(img); };
    img.src = room.still;
    return;
  }
  card.hidden = true;
  clip.ontimeupdate = () => {
    if (mode === "room" && clip.duration && clip.currentTime / clip.duration > 0.42) card.hidden = false;
  };
  clip.onended = () => { if (mode === "room") card.hidden = false; };
  playClip(room.clip, false);
}
function backToHub() {
  mode = "hub";
  card.hidden = true;
  showHub(true);
  pulse(8);
  if (reduced) {
    const img = new Image();
    img.onload = () => drawCover(img);
    img.src = "/cine/hub.webp";
    return;
  }
  playClip("/cine/hub.mp4", true);
}

function tick(now) {
  raf = 0;
  const ease = 1 - Math.exp(-Math.min(0.05, 0.016) * 14);
  shown += (target - shown) * (reduced ? 1 : 0.18);
  if (Math.abs(target - shown) < 0.001) shown = target;
  if (mode !== "room") {
    if (clip.classList.contains("show") && shown < 0.98) clip.classList.remove("show");
    drawFrame(shown);
  }
  paintCopy(shown);
  rotor.style.transform = `rotate(${shown * 360}deg)`;
  if (shown >= 0.985 && mode === "scrub") enterHub();
  if (shown < 0.96 && mode === "hub") leaveHubToScrub();
  if (Math.abs(target - shown) > 0.001) wake();
  void now;
  void ease;
}
function wake() { if (!raf) raf = requestAnimationFrame(tick); }

addEventListener("scroll", () => {
  if (ignoreScroll) { ignoreScroll -= 1; return; }
  if (reduced || mode === "room") return;
  target = readScroll();
  if (target >= 0.97) target = 1;
  wheel.setAttribute("aria-valuenow", String(Math.round(target * 100)));
  wake();
}, { passive: true });

let lastAngle = null;
let dragging = false;
let armed = -1;
function angleOf(x, y) {
  const r = wheel.getBoundingClientRect();
  return Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2));
}
function turn(angle) {
  if (lastAngle == null) { lastAngle = angle; return; }
  let delta = angle - lastAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  lastAngle = angle;
  const prev = target;
  setTarget(target + delta / (Math.PI * 2), false);
  const step = Math.floor(target * 16);
  if (step !== armed) { armed = step; tickSound(); pulse(8); }
  if (prev < 1 && target === 1) whoosh();
}
wheel.addEventListener("pointerdown", (e) => {
  if (e.target.closest && e.target.closest("#mute")) return;
  dragging = true;
  try { wheel.setPointerCapture(e.pointerId); } catch { /* iOS may refuse capture */ }
  lastAngle = angleOf(e.clientX, e.clientY);
  prime();
});
wheel.addEventListener("pointermove", (e) => { if (dragging) turn(angleOf(e.clientX, e.clientY)); });
const release = () => { dragging = false; lastAngle = null; };
wheel.addEventListener("pointerup", release);
wheel.addEventListener("pointercancel", release);
wheel.addEventListener("touchmove", (e) => { if (dragging) e.preventDefault(); }, { passive: false });
wheel.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setTarget(target + 0.06, false); tickSound(); }
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setTarget(target - 0.06, false); }
});

function glide(to) {
  const from = target;
  const t0 = performance.now();
  const step = (now) => {
    const u = Math.min(1, (now - t0) / 1500);
    const e = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
    const prev = target;
    setTarget(from + (to - from) * e, false);
    if (prev < 1 && target === 1) whoosh();
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
document.querySelector("#open-vault").addEventListener("click", () => { prime(); glide(1); });
document.querySelector("#reset-vault").addEventListener("click", () => { mode = "scrub"; card.hidden = true; glide(0); });

hub.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-room]");
  if (!btn) return;
  prime();
  openRoom(btn.dataset.room);
});
document.querySelector("#back").addEventListener("click", backToHub);

muteBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const c = context();
  if (c && c.state === "suspended") c.resume();
  primed = true;
  muted = !muted;
  paintMute();
});
addEventListener("pointerdown", (e) => {
  if (e.target.closest && e.target.closest("#mute")) return;
  prime();
}, { once: true });

addEventListener("resize", () => { sizeCanvas(); drawFrame(shown); });
sizeCanvas();
paintMute();
paintCopy(0);
loadAll();
wake();
if (reduced) setTarget(0, true);
