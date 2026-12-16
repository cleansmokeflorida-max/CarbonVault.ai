// Builds public/index.html from the template below + original SVG art (tools/art.mjs).
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import * as A from "./art.mjs";
import { creatorDnaSection } from "./creator-dna.mjs";

const extraDefs = `<pattern id="cardWeave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="rgba(255,255,255,.035)"/><rect x="4" y="4" width="4" height="4" fill="rgba(255,255,255,.035)"/></pattern>
<linearGradient id="cardSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#a855f7" stop-opacity=".22"/></linearGradient>`;
const defs = A.defs().replace("</defs>", extraDefs + "</defs>");

const WIDTHS = { hero: [640, 960, 1455], collection: [600, 1000, 1500], strain: [600, 1000, 1500], room: [600, 1000, 1500] };
const pic = (name, sizes, { alt = "", eager = false, hi = false, cls = "", w, h, fallback }) => `<picture><source type="image/webp" srcset="${WIDTHS[name].map((x) => `/img/${name}-${x}.webp ${x}w`).join(", ")}" sizes="${sizes}"><img${cls ? ` class="${cls}"` : ""} src="/img/${name}-${fallback}.jpg" srcset="${WIDTHS[name].map((x) => `/img/${name}-${x}.jpg ${x}w`).join(", ")}" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${alt ? "" : ' aria-hidden="true"'} decoding="async"${eager ? "" : ' loading="lazy"'}${hi ? ' fetchpriority="high"' : ""}></picture>`;

const CATS = { diamonds: "Diamonds", gold: "Gold", platinum: "Platinum", silver: "Silver", crowns: "Crowns" };
const stand = (cat, name, art, interest, delay = 0) => `
<article class="stand rv" data-cat="${cat}" style="--d:${delay}s">
  <div class="cone" aria-hidden="true"></div>
  <div class="art">${art}</div>
  <div class="ped" aria-hidden="true"></div>
  <div class="plaque">
    <h3>${name}</h3>
    <p class="cat">${CATS[cat]}</p>
    <p class="ph"><span class="tag">Placeholder</span> Specifications &amp; price</p>
    <button class="enq" type="button" data-interest="${interest}">Enquire <span aria-hidden="true">→</span></button>
  </div>
</article>`;

// DNA helix of glass capsules: strands are drawn on canvas, capsules are positioned by app.js (data-a = angle on the helix).
const N_CAPS = 8;
let caps = "";
for (let i = 0; i < N_CAPS; i++) {
  caps += `<button class="cap" type="button" data-a="${i * 90}" data-interest="Graded cards &amp; TCG" aria-label="Capsule ${i + 1} of ${N_CAPS}: your slab here. Enquire about this slot.">
  <span class="cap-glass"><span class="slab"><b>Your slab here</b><small>Slot ${String(i + 1).padStart(2, "0")} · Grade —</small></span></span>
  <span class="cap-ring" aria-hidden="true"></span>
  <span class="cap-crown" aria-hidden="true">${A.miniCrown()}</span>
  <span class="cap-base" aria-hidden="true"><span class="cap-gem">${A.miniGem()}</span></span>
</button>`;
}

let bolts = "";
for (let i = 0; i < 16; i++) bolts += `<i class="bolt" style="--a:${i * 22.5}deg"></i>`;
let studs = "";
for (let i = 0; i < 24; i++) studs += `<i style="--a:${i * 15}deg"></i>`;

const HERO_ALT = "Concept render: a chrome-and-crystal vault inside a purple DNA helix, holding a graded football card on a glowing pedestal beside a gold crown, a diamond and gold bars.";
const MARK = `<b>VAULT</b><sup>™</sup>`;
const BRAND = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="url(#gChrome)" stroke-width="3.5"/><circle cx="32" cy="32" r="21" fill="url(#gFace)"/><path d="M32 16l11 11-11 19-11-19z" fill="none" stroke="url(#gViolet)" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 27h22" stroke="url(#gViolet)" stroke-width="2"/></svg>`;
const BOOT = `document.documentElement.classList.add("js");if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("rm")`;
const preloadSet = WIDTHS.hero.map((x) => `/img/hero-${x}.webp ${x}w`).join(", ");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>VAULT™ — A luxury vault for graded collectibles. This is not for everyone.</title>
<meta name="description" content="VAULT™ — a luxury vault for graded collectibles: sports cards, Pokémon and trading cards, plus diamonds, gold and treasures. Request access.">
<meta name="theme-color" content="#05030b">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VAULT™">
<meta property="og:title" content="VAULT™ — A luxury vault for graded collectibles">
<meta property="og:description" content="Graded cards, collectibles and treasures, sealed in glass and kept in light. This is not for everyone. Request access.">
<meta property="og:image" content="/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="VAULT™ — A luxury vault for graded collectibles">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" type="image/webp" imagesrcset="${preloadSet}" imagesizes="100vw" fetchpriority="high">
<link rel="preload" href="/fonts/CormorantGaramond-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/Inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/styles.css">
<script>${BOOT}</script>
</head>
<body>
${defs}
<a class="skip" href="#collection">Skip to the collection</a>

<header class="nav" id="nav">
  <a class="brand" href="#top" aria-label="VAULT™ — home">${BRAND}<span class="wm">${MARK}</span></a>
  <nav class="links" id="links" aria-label="Primary">
    <a href="/">Vault Sesh</a><a href="#collection">Collection</a><a href="#capsules">Capsules</a><a href="#creator-dna">Sesh DNA</a><a href="#treasures">Treasures</a><a href="#about">About</a><a href="#access">Access</a><a href="#contact">Contact</a>
  </nav>
  <a class="btn btn-violet btn-sm nav-cta" href="#access">Request access</a>
  <button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="links" aria-label="Menu"><span></span><span></span></button>
</header>

<main id="top">
<!-- ============ GATE: the vault door opens onto the hero render ============ -->
<section class="gate" id="gate" aria-label="VAULT™">
  <div class="stage" id="stage">
    <div class="bgimg">${pic("hero", "100vw", { eager: true, hi: true, w: 1455, h: 912, fallback: 960 })}</div>
    <div class="ambient" aria-hidden="true"></div>

    <div class="interior">
      <div class="int-img">${pic("hero", "100vw", { eager: true, w: 1455, h: 912, fallback: 960 })}</div>
      <div class="int-glow"></div>
    </div>
    <p class="sr">${HERO_ALT}</p>

    <div class="portal" aria-hidden="true">
      <div class="frame"><div class="studs">${studs}</div></div>
      <div class="door">
        <div class="face"></div>
        <div class="carbon-ring"></div>
        <div class="neon-ring"></div>
        <div class="bolts">${bolts}</div>
        <div class="dial" id="dial">${A.dialSvg()}</div>
        <div class="pointer"></div>
        <div class="lamp" id="lamp"><i></i><span id="lampText">Locked</span></div>
        <div class="plate">VAULT</div>
      </div>
    </div>

    <canvas class="dust" id="dust" aria-hidden="true"></canvas>

    <div class="copy" id="copy">
      <p class="eyebrow"><span class="rule"></span>Private vault · Graded collectibles</p>
      <h1 class="wordmark">${MARK}</h1>
      <p class="tag-serif">Graded cards, collectibles and treasures — sealed in glass, kept in light.</p>
      <p class="not-for">This is not for everyone.</p>
      <div class="cta">
        <a class="btn btn-violet" id="open" href="#collection">Open the vault</a>
        <a class="btn btn-ghost" href="#access">Request access</a>
      </div>
    </div>

    <p class="welcome" id="welcome" aria-hidden="true">You’re inside.<span>Concept render · scroll to explore</span></p>
    <div class="cue" id="cue" aria-hidden="true"><span></span>Scroll to open</div>
    <div class="fade-bottom" aria-hidden="true"></div>
  </div>
</section>

<!-- ============ COLLECTION: render 2 feature ============ -->
<section class="sec collection" id="collection" aria-labelledby="col-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>The collection</p>
    <div class="head">
      <h2 id="col-h" class="rv">Graded. Sealed.<br><em>On display.</em></h2>
      <p class="lede rv">VAULT™ is a luxury vault for graded collectibles — sports cards, Pokémon and trading card games — alongside diamonds, gold and other treasures.</p>
    </div>
    <figure class="feature rv">
      ${pic("collection", "(min-width: 1240px) 1180px, 100vw", { alt: "Concept render: a double helix of crystal strands holding glass capsules on chrome and gold bases, each displaying a graded trading card.", w: 1500, h: 1194, fallback: 1000, cls: "feat-img" })}
      <figcaption><span class="tag">Concept render</span> Illustrative artwork only. No card, grade, player, character or value shown is a real listing or an owned item.</figcaption>
    </figure>
    <ul class="pills rv" aria-label="What the vault is for">
      <li>Graded sports cards</li><li>Pokémon &amp; trading card games</li><li>Diamonds</li><li>Gold &amp; precious metals</li><li>Crowns &amp; treasures</li>
    </ul>
  </div>
</section>

<!-- ============ CAPSULES: DNA helix carousel ============ -->
<section class="sec capsules" id="capsules" aria-labelledby="cap-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>The capsules</p>
    <div class="head">
      <h2 id="cap-h" class="rv">Your slab <em>here.</em></h2>
      <p class="lede rv">Each capsule is a slot for one graded slab, lit like it matters. These are placeholders — nothing inside is a real listing. Drag the helix, or use the arrows.</p>
    </div>
    <div class="helix-wrap rv">
      <div class="helix-stage" id="helixStage" role="group" aria-roledescription="carousel" aria-label="DNA helix of glass capsules">
        <div class="glowfloor" aria-hidden="true"></div>
        <canvas class="hxc" id="hxBack" aria-hidden="true"></canvas>
        <div class="caps" id="caps">${caps}</div>
        <canvas class="hxc front" id="hxFront" aria-hidden="true"></canvas>
      </div>
      <div class="ctrl" role="group" aria-label="Carousel controls">
        <button class="round" id="prev" type="button" aria-label="Previous capsule"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="round" id="play" type="button" aria-pressed="false" aria-label="Pause rotation"><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></button>
        <button class="round" id="next" type="button" aria-label="Next capsule"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
    </div>
  </div>
</section>

${creatorDnaSection(pic)}

<!-- ============ TREASURES ============ -->
<section class="sec vault" id="treasures" aria-labelledby="vault-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>Treasures</p>
    <div class="head">
      <h2 id="vault-h" class="rv">Beyond the slabs,<br>the vault keeps its <em>treasures.</em></h2>
      <p class="lede rv">Diamonds, gold, platinum, silver and a crown — the kinds of pieces VAULT™ is built to hold. The artwork is illustrative; real inventory, specifications and pricing are placeholders until confirmed.</p>
    </div>

    <div class="chips rv" role="group" aria-label="Filter the treasures">
      <button type="button" class="chip" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="chip" data-f="diamonds" aria-pressed="false">Diamonds</button>
      <button type="button" class="chip" data-f="gold" aria-pressed="false">Gold</button>
      <button type="button" class="chip" data-f="platinum" aria-pressed="false">Platinum</button>
      <button type="button" class="chip" data-f="silver" aria-pressed="false">Silver</button>
      <button type="button" class="chip" data-f="crowns" aria-pressed="false">Crowns</button>
    </div>

    <div class="shelf" id="shelf">
      ${stand("crowns", "Gold crown", A.crown(), "Crowns & treasures", 0)}
      ${stand("diamonds", "Round brilliant diamond", A.brilliant(), "Diamonds", 0.08)}
      ${stand("diamonds", "Emerald-cut diamond", A.emerald(), "Diamonds", 0.16)}
      ${stand("gold", "Gold bar", A.bar("gold"), "Gold & metals", 0.24)}
      ${stand("gold", "Gold coins", A.coins("gold"), "Gold & metals", 0.32)}
      ${stand("platinum", "Platinum bar", A.bar("plat"), "Gold & metals", 0.4)}
      ${stand("silver", "Silver bar", A.bar("silver"), "Gold & metals", 0.48)}
      ${stand("silver", "Silver coins", A.coins("silver"), "Gold & metals", 0.56)}
    </div>
    <p class="note rv" id="empty" hidden>Nothing on this shelf yet.</p>
  </div>
</section>

<!-- ============ ABOUT ============ -->
<section class="sec about" id="about" aria-labelledby="about-h">
  <div class="wrap two">
    <div>
      <p class="eyebrow rv"><span class="rule"></span>About</p>
      <h2 id="about-h" class="rv">A vault is a promise <em>kept quietly.</em></h2>
      <p class="lede rv">VAULT™ is an independent company founded by Dillon Alfinito.</p>
      <p class="body rv"><span class="tag">Placeholder</span> [Company description to come: what VAULT™ offers, who it serves, how membership works, and what makes it different. Dillon to provide.]</p>
      <div class="team rv" aria-label="Team">
        <div class="person"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="url(#gChrome)"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20z" fill="url(#gChrome)"/></svg></div><div><h3>Dillon Alfinito</h3><p>Founder</p></div></div>
        <div class="person ghost"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg></div><div><h3>[Team member]</h3><p><span class="tag">Placeholder</span></p></div></div>
        <div class="person ghost"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg></div><div><h3>[Team member]</h3><p><span class="tag">Placeholder</span></p></div></div>
      </div>
    </div>
    <aside class="facts rv" aria-label="Company facts">
      <h3>The company</h3>
      <dl>
        <div><dt>Name</dt><dd>VAULT™</dd></div>
        <div><dt>Founder</dt><dd>Dillon Alfinito</dd></div>
        <div><dt>Status</dt><dd>Independent company</dd></div>
        <div><dt>Focus</dt><dd>Graded collectibles and vault treasures</dd></div>
        <div><dt>Founded</dt><dd><span class="tag">Placeholder</span> [Year]</dd></div>
        <div><dt>Headquarters</dt><dd><span class="tag">Placeholder</span> [City, country]</dd></div>
        <div><dt>Grading partners</dt><dd><span class="tag">Placeholder</span> [If any]</dd></div>
        <div><dt>Patents / licences</dt><dd><span class="tag">Placeholder</span> [If any]</dd></div>
      </dl>
    </aside>
  </div>
</section>

<!-- ============ ACCESS ============ -->
<section class="sec access" id="access" aria-labelledby="acc-h">
  <div class="wrap two">
    <div class="acc-left">
      <p class="eyebrow rv"><span class="rule"></span>Exclusive access</p>
      <h2 id="acc-h" class="rv">This is not <em>for everyone.</em></h2>
      <p class="lede rv">Access to the vault is by request. Tell us who you are and what you’re looking for; a request puts you on the list.</p>
      <div class="card3d rv" id="card" aria-hidden="true"><div class="card-in">${A.membershipCard()}</div></div>
      <p class="body rv"><span class="tag">Placeholder</span> [Membership tiers, benefits, review process and pricing — to be defined and confirmed. The card above is illustrative.]</p>
    </div>
    <form class="form rv" id="form" action="/api/request-access" method="post" novalidate aria-labelledby="form-h">
      <h3 id="form-h">Request access</h3>
      <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" type="text" autocomplete="name" required maxlength="120"><p class="err" id="e-name" role="alert"></p></div>
      <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200"><p class="err" id="e-email" role="alert"></p></div>
      <div class="field"><label for="f-interest">I’m interested in</label>
        <div class="sel"><select id="f-interest" name="interest"><option value="">Select (optional)</option><option>Graded cards &amp; TCG</option><option>Creator DNA</option><option>Diamonds</option><option>Gold &amp; metals</option><option>Crowns &amp; treasures</option><option>Partnership</option><option>Press</option><option>Something else</option></select></div>
        <p class="err" id="e-interest" role="alert"></p></div>
      <div class="field"><label for="f-message">Message <span class="opt">(optional)</span></label><textarea id="f-message" name="message" rows="4" maxlength="1500"></textarea></div>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
      <label class="check"><input type="checkbox" id="f-consent" name="consent"><span class="box" aria-hidden="true"></span><span>I agree to be contacted about my request.</span></label>
      <p class="err" id="e-consent" role="alert"></p>
      <button class="btn btn-violet btn-block" id="submit" type="submit">Request access</button>
      <p class="status" id="status" role="status" aria-live="polite"></p>
      <noscript><p class="status show">JavaScript is needed to send this form. <span class="tag">Placeholder</span> Email: [contact email — to come].</p></noscript>
    </form>
  </div>
</section>
</main>

<footer class="foot" id="contact">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="#top" aria-label="VAULT™ — back to top">${BRAND}<span class="wm">${MARK}</span></a>
        <p class="small">A luxury vault for graded collectibles. This is not for everyone.</p>
      </div>
      <div>
        <h3>Contact</h3>
        <ul class="plain">
          <li>Requests: use the <a href="#access">access form</a></li>
          <li><span class="tag">Placeholder</span> Email: [contact email]</li>
          <li><span class="tag">Placeholder</span> Press: [press contact]</li>
          <li><span class="tag">Placeholder</span> Address: [if public]</li>
        </ul>
      </div>
      <div>
        <h3>Explore</h3>
        <ul class="plain"><li><a href="/">Vault Sesh</a></li><li><a href="#collection">Collection</a></li><li><a href="#capsules">Capsules</a></li><li><a href="#creator-dna">Sesh DNA</a></li><li><a href="#treasures">Treasures</a></li><li><a href="#access">Request access</a></li></ul>
      </div>
    </div>
    <p class="legal">© <span id="yr">2026</span> VAULT™. All rights reserved. <span class="tag">Placeholder</span> [Terms · Privacy — to come]. Artwork on this site is illustrative concept art; nothing here is an offer to sell, a listing, a grade, or a statement of value. Third-party names and characters that appear in concept renders belong to their owners.</p>
  </div>
</footer>
<script src="/app.js" defer></script>
</body>
</html>
`;
mkdirSync(new URL("../public/collection/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/collection/index.html", import.meta.url), html);
console.log("public/collection/index.html", html.length, "bytes");

// CSP: allow exactly this inline boot script by hash, nothing else inline for scripts.
const hash = createHash("sha256").update(BOOT).digest("base64");
const hp = new URL("../public/_headers", import.meta.url);
let h = readFileSync(hp, "utf8").replace(/script-src '[^;]*'(?: 'sha256-[^']*')?;/, `script-src 'self' 'sha256-${hash}';`);
writeFileSync(hp, h);
console.log("CSP hash", hash);
