/* CarbonVault.ai — vault door, DNA helix carousel, gallery filter, access form. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);

  $("#yr").textContent = new Date().getFullYear();

  /* ---- nav ---- */
  const menu = $("#menu"), links = $("#links");
  const setMenu = (open) => { menu.setAttribute("aria-expanded", open); links.classList.toggle("open", open); };
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---- vault door: scroll drives dial → bolts → swing → reveal ---- */
  const gate = $("#gate"), stage = $("#stage"), copy = $("#copy"), lamp = $("#lamp"), lampText = $("#lampText");
  let state = { p: -1 };
  const setP = (p) => {
    const dial = ease(clamp(p / 0.36)) * 720;
    const bolt = ease(clamp((p - 0.24) / 0.16));
    const swing = ease(clamp((p - 0.38) / 0.34));
    const reveal = ease(clamp((p - 0.6) / 0.4));
    const cp = 1 - clamp(p / 0.28);
    const s = stage.style;
    s.setProperty("--dial", dial.toFixed(1) + "deg");
    s.setProperty("--bolt", bolt.toFixed(3));
    s.setProperty("--swing", swing.toFixed(3));
    s.setProperty("--reveal", reveal.toFixed(3));
    s.setProperty("--copy", cp.toFixed(3));
    copy.classList.toggle("gone", cp <= 0.01);
    const open = p > 0.4;
    lamp.classList.toggle("open", open);
    lampText.textContent = open ? "Open" : p > 0.05 ? "Unlocking" : "Locked";
  };
  const progress = () => {
    const max = gate.offsetHeight - innerHeight;
    return max > 0 ? clamp(-gate.getBoundingClientRect().top / max) : 0;
  };
  if (!reduced) {
    let raf = 0;
    const tick = () => { raf = 0; const p = progress(); if (Math.abs(p - state.p) > 0.0004) { state.p = p; setP(p); } };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    tick();
  } else { setP(0); }

  // "Open the vault": scroll to where the door is fully open and the gallery begins
  $("#open").addEventListener("click", (e) => {
    e.preventDefault();
    const target = reduced ? $("#collection") : null;
    if (target) { target.scrollIntoView(); return; }
    const y = gate.offsetTop + gate.offsetHeight - innerHeight + 2;
    scrollTo({ top: y, behavior: "smooth" });
  });

  /* ---- gold dust ---- */
  const cv = $("#dust");
  if (cv && !reduced) {
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, parts = [], run = true;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const mk = (init) => ({ x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: Math.random() * 1.6 + .4, v: Math.random() * .25 + .06, a: Math.random() * .6 + .2, t: Math.random() * 6 });
    const seed = () => { parts = Array.from({ length: Math.round(Math.min(70, W / 18)) }, () => mk(true)); };
    size(); seed();
    addEventListener("resize", () => { size(); seed(); });
    const io = new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) frame(); });
    io.observe(stage);
    document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) frame(); });
    const frame = () => {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y -= p.v; p.t += .02; p.x += Math.sin(p.t) * .15;
        if (p.y < -10) Object.assign(p, mk(false));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        const a = p.a * (.6 + Math.sin(p.t * 2) * .4);
        g.addColorStop(0, `rgba(216,180,254,${a})`); g.addColorStop(1, "rgba(216,180,254,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    };
    frame();
  }

  /* ---- reveal on scroll ---- */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach((n) => io.observe(n));
  } else rv.forEach((n) => n.classList.add("in"));

  /* ---- gallery filter ---- */
  const chips = $$(".chip"), items = $$("#shelf .stand"), empty = $("#empty");
  chips.forEach((c) => c.addEventListener("click", () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    const f = c.dataset.f;
    let n = 0;
    items.forEach((it) => {
      const show = f === "all" || it.dataset.cat === f;
      it.hidden = !show;
      if (show) { n++; it.classList.add("in"); }
    });
    empty.hidden = n > 0;
  }));


  /* ---- DNA helix carousel: strands on canvas, capsules positioned in JS ---- */
  const hs = $("#helixStage"), capsEl = $$("#caps .cap"), cB = $("#hxBack"), cF = $("#hxFront"), playBtn = $("#play");
  if (hs && cB && cF) {
    const R = 230, P = 240, F = 1150, TILT = 9 * Math.PI / 180, RAD = Math.PI / 180;
    const ctxB = cB.getContext("2d"), ctxF = cF.getContext("2d");
    let W = 0, H = 0, k = 1, dpr = 1;
    let rot = 0, target = null, auto = !reduced, hover = false, visible = false, last = 0, dragging = false, dragX = 0, moved = 0, raf = 0;

    // crystal sprites (violet / blue), pre-rendered once
    const sprite = (c1, c2) => {
      const s = document.createElement("canvas"); s.width = s.height = 64; const g = s.getContext("2d");
      const halo = g.createRadialGradient(32, 32, 2, 32, 32, 32); halo.addColorStop(0, "rgba(216,180,254,.55)"); halo.addColorStop(1, "rgba(168,85,247,0)");
      g.fillStyle = halo; g.fillRect(0, 0, 64, 64);
      const grad = g.createLinearGradient(14, 8, 50, 56); grad.addColorStop(0, "#ffffff"); grad.addColorStop(.45, c1); grad.addColorStop(1, c2);
      g.beginPath(); g.moveTo(32, 12); g.lineTo(48, 28); g.lineTo(32, 52); g.lineTo(16, 28); g.closePath();
      g.fillStyle = grad; g.fill(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.2; g.stroke();
      g.beginPath(); g.moveTo(16, 28); g.lineTo(48, 28); g.moveTo(32, 12); g.lineTo(26, 28); g.lineTo(32, 52); g.moveTo(32, 12); g.lineTo(38, 28); g.lineTo(32, 52);
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = .8; g.stroke();
      return s;
    };
    const SP = [sprite("#d8b4fe", "#7c3aed"), sprite("#bfdbfe", "#6d28d9")];

    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = hs.clientWidth; H = hs.clientHeight;
      k = Math.max(.5, Math.min(1.05, W / 780, H / 640));
      for (const c of [cB, cF]) { c.width = W * dpr; c.height = H * dpr; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); }
      render();
    };
    // project a point on the helix: angle (deg, includes rotation), height in px
    const proj = (th, y) => {
      const t = th * RAD, x = R * Math.sin(t), z = R * Math.cos(t);
      const yy = y * Math.cos(TILT) + z * Math.sin(TILT), sc = F / (F - z);
      return { x: W / 2 + x * sc * k, y: H * .5 + yy * sc * k, s: sc * k, d: (Math.cos(t) + 1) / 2, z };
    };
    const hy = (u) => (u / 360 - .875) * P;

    const render = () => {
      if (!W) return;
      ctxB.clearRect(0, 0, W, H); ctxF.clearRect(0, 0, W, H);
      // rungs
      ctxB.lineWidth = 1;
      for (let u = -90; u <= 720; u += 22.5) {
        const a = proj(u + rot, hy(u)), b = proj(u + 180 + rot, hy(u));
        ctxB.strokeStyle = `rgba(196,161,255,${.1 + .22 * Math.min(a.d, b.d) + .1})`;
        ctxB.beginPath(); ctxB.moveTo(a.x, a.y); ctxB.lineTo(b.x, b.y); ctxB.stroke();
      }
      // strands
      for (let st = 0; st < 2; st++) {
        for (let u = -100; u <= 730; u += 3) {
          const p = proj(u + st * 180 + rot, hy(u));
          const sz = 11.5 * p.s, ctx = p.z >= 0 ? ctxF : ctxB;
          ctx.globalAlpha = .3 + .7 * p.d;
          ctx.drawImage(SP[st], p.x - sz * 1.15, p.y - sz * 1.15, sz * 2.3, sz * 2.3);
        }
      }
      ctxB.globalAlpha = ctxF.globalAlpha = 1;
      // capsules
      for (const el of capsEl) {
        const a = +el.dataset.a, p = proj(a + rot, hy(a));
        el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${(p.s * .98).toFixed(3)})`;
        el.style.opacity = (.35 + .65 * p.d).toFixed(2);
        el.style.zIndex = p.d > .86 ? 30 : Math.round(p.d * 10);
        el.style.pointerEvents = p.d < .3 ? "none" : "auto";
        el.tabIndex = 0;
      }
    };
    const frame = (t) => {
      raf = 0; if (!visible) return;
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      if (target !== null) {
        const d = target - rot;
        if (Math.abs(d) < .15) { rot = target; target = null; } else rot += d * Math.min(1, dt * 6);
      } else if (auto && !hover && !dragging && !reduced) rot += dt * 7;
      else { /* idle */ }
      render();
      if (target !== null || (auto && !hover && !dragging && !reduced) || dragging) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };
    const syncBtn = () => { playBtn.setAttribute("aria-pressed", String(!auto)); playBtn.setAttribute("aria-label", auto ? "Pause rotation" : "Start rotation"); };
    syncBtn();
    const step = (dir) => { if (reduced) { rot += dir * 90; render(); } else { target = (target === null ? rot : target) + dir * 90; kick(); } };
    $("#prev").addEventListener("click", () => step(-1));
    $("#next").addEventListener("click", () => step(1));
    playBtn.addEventListener("click", () => { auto = !auto; syncBtn(); kick(); });
    hs.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    hs.addEventListener("pointerleave", () => { hover = false; kick(); });
    hs.addEventListener("pointerdown", (e) => { dragging = true; moved = 0; dragX = e.clientX; target = null; hs.classList.add("drag"); kick(); });
    addEventListener("pointermove", (e) => { if (!dragging) return; const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx); rot += dx * .45; render(); });
    const endDrag = () => { dragging = false; hs.classList.remove("drag"); kick(); };
    addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
    hs.addEventListener("click", (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    hs.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1); });
    // focusing a capsule brings it to the front
    capsEl.forEach((el) => el.addEventListener("focus", () => {
      hover = true;
      const a = +el.dataset.a, cur = (target === null ? rot : target);
      const want = -a, n = Math.round((cur - want) / 360);
      target = want + n * 360; if (reduced) { rot = target; target = null; render(); } else kick();
    }));
    capsEl.forEach((el) => el.addEventListener("blur", () => { hover = false; }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(hs);
    addEventListener("resize", size);
    size();
  }

  /* ---- enquire buttons preselect the form ---- */
  const sel = $("#f-interest");
  $$(".enq, .cap").forEach((b) => b.addEventListener("click", () => {
    sel.value = b.dataset.interest || "";
    $("#access").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    setTimeout(() => $("#f-name").focus({ preventScroll: true }), reduced ? 0 : 600);
  }));

  /* ---- membership card tilt ---- */
  const card = $("#card");
  if (card && !reduced && matchMedia("(hover:hover)").matches) {
    const inner = $(".card-in", card);
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      inner.style.setProperty("--ry", (x * 22).toFixed(1) + "deg");
      inner.style.setProperty("--rx", (-y * 18).toFixed(1) + "deg");
    });
    card.addEventListener("pointerleave", () => { inner.style.removeProperty("--ry"); inner.style.removeProperty("--rx"); });
  }

  /* ---- access form ---- */
  const form = $("#form"), status = $("#status"), submit = $("#submit");
  const show = (id, msg) => {
    const el = $("#e-" + id); if (!el) return;
    el.textContent = msg || "";
    const input = $("#f-" + id); if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  };
  const say = (msg, cls) => { status.textContent = msg; status.className = "status " + (cls || ""); };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = {
      name: form.name.value.trim(), email: form.email.value.trim(), interest: form.interest.value,
      message: form.message.value.trim(), website: form.website.value, consent: form.consent.checked,
    };
    const errs = {};
    if (d.name.length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errs.email = "Please enter a valid email address.";
    if (!d.consent) errs.consent = "Please confirm so we can contact you.";
    ["name", "email", "interest", "consent"].forEach((k) => show(k, errs[k]));
    if (Object.keys(errs).length) { say(""); const first = $(`#f-${Object.keys(errs)[0]}`); first && first.focus(); return; }
    submit.disabled = true; submit.textContent = "Sending…"; say("");
    try {
      const res = await fetch("/api/request-access", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        form.reset(); say("Request received. You’re on the list — we’ll be in touch.", "ok");
      } else if (res.status === 422 && out.fields) {
        Object.entries(out.fields).forEach(([k, v]) => show(k, v)); say("Please check the highlighted fields.", "bad");
      } else if (res.status === 429) {
        say("Too many requests from your connection. Please try again later.", "bad");
      } else {
        say("We couldn’t save your request just now. Please try again in a moment.", "bad");
      }
    } catch {
      say("Network error — please check your connection and try again.", "bad");
    } finally {
      submit.disabled = false; submit.textContent = "Request access";
    }
  });
})();
