import { TECH_SESH_LABEL } from "/brand.js";
import { createAudio } from "./audio.js";
import { pulse } from "./haptics.js";

/** Shared with the 3D world. Mutations here are the only tour state. */
export const tour = {
  door: 0,
  glasses: false,
  slide: 1,
  snapAt: -1,
};

const LINES = {
  door: "Turn the wheel in a full circle. Six bolts, then the door swings. Nothing opens by itself.",
  glasses: "Put on the glasses when you want the glass panels. They are a preview, not a live feed.",
  hall: "Four panels in the hall. Friends, creators, a sample chart, and the house. Not live.",
  founder: "Founder vault. The Blood Diamond card is a concept slab, not a listing.",
  travel: "I can walk the red portal and step out of the blue one. Ask me. I will not take you anywhere.",
  lobby: "Home and away, seven slots each. Assemble crew only fills this preview. It does not invite anyone.",
  play: "Snap, throw, catch. The motion stays on this page.",
  lounge: "The crew are silhouettes. No names, no likenesses.",
  dirt: "The rider follows the painted line. Preview traffic only.",
  pool: "Choose a slide level. The riders are placeholders.",
  hangar: "Museum shapes. They do not operate, and they are not blueprints.",
  dinos: "Plaza exhibits. They stay on the floor.",
  motors: "Crystal motor gallery. A concept car, with no badge and no product behind it.",
  helix: "The gold strand. This is the end of the tour.",
  end: "VaultSesh.com is not connected. Features shown are not live.",
};

let booted = false;

export function bootUi() {
  if (booted) return;
  booted = true;
  const audio = createAudio();
  document.querySelectorAll("[data-tech-label]").forEach((el) => {
    el.textContent = TECH_SESH_LABEL;
  });
  if (document.body.classList.contains("tech")) document.title = TECH_SESH_LABEL + " — preview";

  const line = document.querySelector("#dbot-line");
  const sections = [...document.querySelectorAll("main section[data-room]")];
  const say = () => {
    if (!line || !sections.length) return;
    let best = sections[0];
    let dist = Infinity;
    for (const section of sections) {
      const top = Math.abs(section.getBoundingClientRect().top);
      if (top < dist) {
        dist = top;
        best = section;
      }
    }
    const id = best.dataset.room;
    if (line.dataset.room === id) return;
    line.dataset.room = id;
    line.textContent = "Dbot — " + (LINES[id] || LINES.end);
  };
  if (sections.length) {
    say();
    addEventListener("scroll", () => { requestAnimationFrame(say); }, { passive: true });
  }

  const wheel = document.querySelector("#wheel");
  if (wheel) {
    let last = null;
    let armedTick = -1;
    const rotor = wheel.querySelector(".wheel-rotor");
    const setDoor = (value, haptic) => {
      const prev = tour.door;
      let next = Math.min(1, Math.max(0, value));
      if (next >= 0.97) next = 1;
      tour.door = next;
      wheel.setAttribute("aria-valuenow", String(Math.round(tour.door * 100)));
      if (rotor) rotor.style.transform = `rotate(${tour.door * 360}deg)`;
      const step = Math.floor(tour.door * 12);
      if (haptic && step !== armedTick) {
        armedTick = step;
        audio.tick();
        pulse(8);
      }
      if (prev < 1 && tour.door === 1) {
        audio.bolt();
        audio.whoosh();
        pulse([24, 30, 24]);
      }
      const note = document.querySelector("#door-state");
      if (note) {
        note.textContent = tour.door >= 1 ? "Bolts back. Door open." : tour.door > 0 ? "Turning. Bolts retracting." : "Locked.";
      }
    };
    const angleOf = (x, y) => {
      const r = wheel.getBoundingClientRect();
      return Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2));
    };
    let dragging = false;
    const turnTo = (angle) => {
      if (last == null) { last = angle; return; }
      let delta = angle - last;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      last = angle;
      setDoor(tour.door + delta / (Math.PI * 2), true);
    };
    wheel.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { wheel.setPointerCapture(e.pointerId); } catch { /* iOS can refuse capture; moves still arrive */ }
      last = angleOf(e.clientX, e.clientY);
    });
    wheel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      turnTo(angleOf(e.clientX, e.clientY));
    });
    const release = () => { dragging = false; last = null; };
    wheel.addEventListener("pointerup", release);
    wheel.addEventListener("pointercancel", release);
    wheel.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      e.preventDefault();
    }, { passive: false });
    wheel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setDoor(tour.door + 0.08, true); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setDoor(tour.door - 0.08, true); }
    });

    const glide = (to) => {
      const from = tour.door;
      const start = performance.now();
      const frame = (now) => {
        const u = Math.min(1, (now - start) / 900);
        const eased = u * u * (3 - 2 * u);
        setDoor(from + (to - from) * eased, true);
        if (u < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    document.querySelector("#open-door")?.addEventListener("click", () => glide(1));
    document.querySelector("#reset-door")?.addEventListener("click", () => glide(0));
  }

  const setGlasses = (on) => {
    tour.glasses = on;
    document.body.classList.toggle("glasses-on", on);
    document.querySelectorAll("[data-glasses]").forEach((btn) => btn.setAttribute("aria-pressed", String(on)));
  };
  document.querySelectorAll("[data-glasses]").forEach((btn) => {
    btn.addEventListener("click", () => setGlasses(!tour.glasses));
  });

  document.querySelectorAll("[data-travel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const note = document.querySelector("#travel-note");
      if (note) note.textContent = "Preview: Dbot enters the red portal and steps out of the blue one. The page stays here.";
      audio.whoosh();
      pulse([16, 40, 20]);
      document.dispatchEvent(new CustomEvent("vault-travel"));
    });
  });

  document.querySelectorAll("[data-assemble]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const root = btn.closest("[data-lobby]") || document;
      root.querySelectorAll('[data-slot="open"]').forEach((slot) => {
        slot.dataset.slot = "ready";
        slot.textContent = "Ready · Preview";
      });
      const note = document.querySelector("#lobby-note");
      if (note) note.textContent = "Preview only. No invite was sent.";
      document.dispatchEvent(new CustomEvent("vault-assemble"));
    });
  });

  document.querySelectorAll("[data-snap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tour.snapAt = performance.now();
      const ball = document.querySelector("#css-ball");
      if (ball) {
        ball.classList.remove("thrown");
        void ball.offsetWidth;
        ball.classList.add("thrown");
      }
      audio.whoosh();
      pulse(12);
    });
  });

  document.querySelectorAll("[data-slide]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tour.slide = Number(btn.dataset.slide) || 1;
      document.querySelectorAll("[data-slide]").forEach((el) => {
        el.setAttribute("aria-pressed", String(el === btn));
      });
    });
  });

  const hand = document.querySelector("#hand");
  const mat = document.querySelector("#mat-msg");
  if (hand && mat) {
    let placed = null;
    hand.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-card]");
      if (!btn) return;
      placed = btn.dataset.card;
      mat.textContent = placed + " is on the mat. Preview of the move: it holds the lane. Nothing is scored.";
      hand.querySelectorAll("[data-card]").forEach((el) => el.setAttribute("aria-pressed", String(el === btn)));
    });
    document.querySelector("#reset-cards")?.addEventListener("click", () => {
      placed = null;
      mat.textContent = "Playmat empty.";
      hand.querySelectorAll("[data-card]").forEach((el) => el.setAttribute("aria-pressed", "false"));
    });
  }
}
