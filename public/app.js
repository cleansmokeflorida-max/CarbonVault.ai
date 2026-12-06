/* CarbonVault.ai — vault door, DNA helix carousel, gallery filter, Creator DNA explorer, access form. No dependencies. */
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


  /* ---- Creator house video: muted autoplay, ping-pong, pause off-screen ---- */
  const houseVid = $("#houseVid");
  if (houseVid) {
    const playHouse = () => {
      if (reduced) { houseVid.pause(); houseVid.removeAttribute("autoplay"); return; }
      let dir = 1, raf = 0;
      const rewind = () => {
        if (dir > 0 || houseVid.paused && dir > 0) return;
        const next = houseVid.currentTime - (1 / 24);
        if (next <= 0.05) {
          houseVid.currentTime = 0;
          dir = 1;
          houseVid.play().catch(() => {});
          return;
        }
        try { houseVid.currentTime = next; } catch {}
        raf = requestAnimationFrame(rewind);
      };
      houseVid.addEventListener("ended", () => {
        dir = -1;
        houseVid.pause();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(rewind);
      });
      const io = new IntersectionObserver(([e]) => {
        if (reduced) return;
        if (e.isIntersecting) {
          if (dir > 0) houseVid.play().catch(() => {});
          else raf = requestAnimationFrame(rewind);
        } else {
          houseVid.pause();
          cancelAnimationFrame(raf);
        }
      }, { threshold: 0.25 });
      io.observe(houseVid);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { houseVid.pause(); cancelAnimationFrame(raf); }
        else if (dir > 0) houseVid.play().catch(() => {});
      });
    };
    playHouse();
  }

  /* ---- Creator DNA semantic-zoom explorer ---- */
  const explorer = $("#explorer");
  if (explorer) {
    const dataEl = $("#dna-data");
    const raw = dataEl ? (dataEl.content ? dataEl.content.textContent : dataEl.textContent) : "";
    const DATA = raw && raw.trim() ? JSON.parse(raw) : { tiers: [], creators: [] };
    const stage = $("#exStage"), cam = $("#exCam"), helix = $("#exHelix");
    const strainEl = $("#exStrain"), back = $("#exBack"), crumb = $("#exCrumb"), live = $("#exLive");
    const tierName = (id) => (DATA.tiers.find((t) => t.id === id) || {}).name || id;
    let level = 1, current = null, cardFocus = null, zoom = 1, diving = false;
    let rotY = 0, spinning = !reduced, hover = false, rafSpin = 0;

    const say = (msg) => { if (live) live.textContent = msg; };
    const setLevel = (n) => {
      level = n;
      explorer.dataset.level = String(n);
      back.hidden = n === 1;
      if (n === 1) { crumb.textContent = "Level 1 · DNA creator chart"; helix.hidden = false; strainEl.hidden = true; strainEl.innerHTML = ""; }
      if (n === 2) crumb.textContent = current ? `Level 2 · Sample creator ${current.n} · ${tierName(current.tier)}` : "Level 2 · DNA strain";
      if (n === 3) crumb.textContent = "Level 3 · Card";
    };

    let offset = 0;
    const layout = () => {
      const nodes = $$(".ex-node", helix);
      const narrow = stage.clientWidth < 720;
      const off = offset * Math.PI / 180;
      if (narrow) {
        const spacing = 86;
        const R = 20;
        nodes.forEach((el, i) => {
          const a = i * 0.9 + off;
          el.style.setProperty("--x", (Math.sin(a) * R).toFixed(1) + "px");
          el.style.setProperty("--y", (i * spacing - ((nodes.length - 1) * spacing) / 2).toFixed(1) + "px");
          el.style.setProperty("--z", "0px");
          el.style.setProperty("--zIndex", String(i + 1));
          el.style.opacity = "1";
        });
        return;
      }
      const R = Math.min(stage.clientWidth * 0.30, 240);
      const span = stage.clientHeight * 0.62;
      nodes.forEach((el, i) => {
        const t = nodes.length > 1 ? i / (nodes.length - 1) : 0;
        const a = i * 0.92 + off;
        const x = Math.sin(a) * R;
        const z = Math.cos(a) * R;
        el.style.setProperty("--x", x.toFixed(1) + "px");
        el.style.setProperty("--y", ((t - 0.5) * span).toFixed(1) + "px");
        el.style.setProperty("--z", z.toFixed(1) + "px");
        el.style.setProperty("--zIndex", String(Math.round(50 + z)));
        el.style.opacity = String(0.45 + (z / (R || 1) + 1) * 0.28);
      });
    };
    layout();
    addEventListener("resize", layout);

    const spin = () => {
      if (!spinning || hover || level !== 1 || reduced) { rafSpin = 0; return; }
      offset = (offset + 0.18) % 360;
      layout();
      rafSpin = requestAnimationFrame(spin);
    };
    const kickSpin = () => { if (!rafSpin && spinning && !reduced && level === 1) rafSpin = requestAnimationFrame(spin); };
    helix.style.animation = "none";
    kickSpin();
    stage.addEventListener("pointerenter", () => { hover = true; });
    stage.addEventListener("pointerleave", () => { hover = false; kickSpin(); });

    const genericCard = (seed) =>
      `<span class="ph-card" aria-hidden="true" style="filter:hue-rotate(${(seed * 47) % 160}deg)"><i></i></span>`;

    const renderStrain = (c) => {
      const eliteInner = c.elite === "render"
        ? `<img src="/img/elite-560.webp" width="560" height="842" alt="Concept render of an example elite graded card. Illustrative only.">`
        : genericCard(Number(c.n));
      const caps = [];
      caps.push(`<button type="button" class="strain-cap elite" data-card="elite" aria-label="Most elite card, Sample creator ${c.n}. Open card.">
        <span class="mini-glass">${eliteInner}<span class="sr">Most elite card</span></span>
      </button>`);
      (c.slabs || []).forEach((name, i) => {
        const a = (i + 1) * 1.1;
        const R = 200 + (i % 2) * 28;
        const x = Math.sin(a) * R, z = Math.cos(a) * R, y = (i - 2) * 36;
        caps.push(`<button type="button" class="strain-cap" data-card="${i}" style="--x:${x}px;--y:${y}px;--z:${z}px;--zIndex:${Math.round(50+z)}" aria-label="${name}, a slab in this strain. Open card.">
          <span class="mini-glass">${genericCard(i + Number(c.n))}<span class="sr">${name}</span></span>
        </button>`);
      });
      strainEl.innerHTML = caps.join("") + `<p class="strain-who"><span class="tag">Sample creator</span><strong>Sample creator ${c.n}</strong><span>${tierName(c.tier)} · Level ${c.level} · ${c.points} pts</span></p>`;
      $$(".strain-cap", strainEl).forEach((btn) => btn.addEventListener("click", () => openCard(c, btn.dataset.card)));
    };

    // lightbox
    let light = $("#exLight");
    if (!light) {
      light = document.createElement("div");
      light.id = "exLight";
      light.className = "ex-light";
      light.hidden = true;
      light.setAttribute("role", "dialog");
      light.setAttribute("aria-modal", "true");
      light.setAttribute("aria-labelledby", "exLightH");
      document.body.appendChild(light);
    }
    const closeLight = () => {
      light.hidden = true;
      light.innerHTML = "";
      setLevel(2);
      say("Closed the card. Back at the DNA strain.");
      const btn = cardFocus && strainEl.querySelector(`[data-card="${cardFocus}"]`);
      (btn || back).focus({ preventScroll: true });
    };
    const openCard = (c, which) => {
      cardFocus = which;
      const isElite = which === "elite";
      const title = isElite ? `Most elite card · Sample creator ${c.n}` : (c.slabs[+which] || "Slab");
      const img = (isElite && c.elite === "render")
        ? `<img src="/img/elite-560.webp" width="560" height="842" alt="Concept render of an example elite graded card in a glass capsule. Illustrative only. Not a real listing.">`
        : genericCard(isElite ? Number(c.n) : +which + Number(c.n));
      light.innerHTML = `<div class="ex-sheet">
        <button class="ex-close" type="button" id="exClose" aria-label="Close card">×</button>
        <div class="ex-art">${img}</div>
        <div>
          <p class="eyebrow"><span class="rule"></span>${isElite ? "Most elite card" : "Slab"}</p>
          <h3 id="exLightH">${title}</h3>
          <p class="tag">Sample listing</p>
          <dl>
            <div><dt>Creator</dt><dd>Sample creator ${c.n} · ${tierName(c.tier)}</dd></div>
            <div><dt>Grade</dt><dd><span class="tag">Placeholder</span> Grade —</dd></div>
            <div><dt>Invention / note</dt><dd>${isElite ? "Center capsule of this DNA strain." : title}</dd></div>
            <div><dt>Points</dt><dd>${c.points} on this strain (sample)</dd></div>
          </dl>
          <p class="body">Illustrative only. Nothing here is a real card, grade, offer or value.</p>
          <span class="btn btn-violet btn-sm ex-soonbtn" aria-disabled="true">View on Millionaire Marketplace (coming soon)</span>
        </div>
      </div>`;
      light.hidden = false;
      setLevel(3);
      say(`Opened ${title}.`);
      $("#exClose", light).addEventListener("click", closeLight);
      light.addEventListener("click", (e) => { if (e.target === light) closeLight(); });
      $("#exClose", light).focus();
    };

    const diveTo = (c, btn) => {
      if (diving || level !== 1) return;
      current = c;
      spinning = false;
      const go = () => {
        helix.hidden = true;
        strainEl.hidden = false;
        renderStrain(c);
        cam.style.transform = "";
        explorer.classList.remove("is-diving");
        setLevel(2);
        say(`Zoomed into Sample creator ${c.n}, ${tierName(c.tier)}. Click a card to open it.`);
        const elite = strainEl.querySelector(".strain-cap.elite");
        elite && elite.focus({ preventScroll: true });
        diving = false;
      };
      if (reduced) { go(); return; }
      diving = true;
      explorer.classList.add("is-diving");
      const r = btn.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const cx = r.left + r.width / 2 - (s.left + s.width / 2);
      const cy = r.top + r.height / 2 - (s.top + s.height / 2);
      cam.style.transform = `translate(${-cx * 2.2}px, ${-cy * 2.2}px) scale(3.2)`;
      setTimeout(go, 880);
    };

    const zoomOut = () => {
      if (level === 3) { closeLight(); return; }
      if (level !== 2 || diving) return;
      const id = current && current.id;
      const done = () => {
        explorer.classList.remove("is-diving");
        cam.style.transform = "";
        setLevel(1);
        spinning = !reduced;
        kickSpin();
        say("Back at the DNA creator chart.");
        const node = id && helix.querySelector(`.ex-btn[data-id="${id}"]`);
        node && node.focus({ preventScroll: true });
        diving = false;
        zoom = 1;
      };
      if (reduced) { done(); return; }
      diving = true;
      explorer.classList.add("is-diving");
      cam.style.transform = "scale(.6)";
      setTimeout(() => { helix.hidden = false; strainEl.hidden = true; strainEl.innerHTML = ""; cam.style.transform = "scale(1)"; setTimeout(done, 400); }, 40);
    };

    $$(".ex-btn", helix).forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = DATA.creators.find((x) => x.id === btn.dataset.id);
        if (c) diveTo(c, btn);
      });
    });
    back.addEventListener("click", zoomOut);

    document.addEventListener("keydown", (e) => {
      if (!explorer.contains(document.activeElement) && light.hidden && e.key !== "Escape") return;
      if (e.key === "Escape") {
        if (level > 1) { e.preventDefault(); zoomOut(); }
        return;
      }
      if (level === 1 && (e.key === "Enter" || e.key === " ")) {
        const btn = document.activeElement.closest && document.activeElement.closest(".ex-btn");
        if (btn) { e.preventDefault(); btn.click(); }
      }
    });

    // Wheel / pinch zoom: over the stage only.
    const onZoom = (delta) => {
      if (diving) return;
      zoom = Math.max(0.4, Math.min(4, zoom * delta));
      if (level === 1 && zoom >= 1.55) {
        const focused = document.activeElement && document.activeElement.closest && document.activeElement.closest(".ex-btn");
        const btn = focused || $(".ex-btn", helix);
        const c = btn && DATA.creators.find((x) => x.id === btn.dataset.id);
        if (c) { zoom = 1; diveTo(c, btn); }
        return;
      }
      if (level === 2 && zoom <= 0.7) { zoom = 1; zoomOut(); return; }
      if (level === 1 && !reduced) cam.style.transform = `scale(${zoom})`;
    };
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      onZoom(e.deltaY > 0 ? 0.92 : 1.08);
    }, { passive: false });

    // Pinch
    const pointers = new Map();
    let pinch0 = 0;
    stage.addEventListener("pointerdown", (e) => { pointers.set(e.pointerId, e); if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    }});
    stage.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, e);
      if (pointers.size === 2 && pinch0) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const ratio = d / pinch0;
        pinch0 = d;
        onZoom(ratio);
      }
    });
    const up = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0; };
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
  }

})();
