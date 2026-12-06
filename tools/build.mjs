// Builds public/index.html from the template below + original SVG art (tools/art.mjs).
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as A from "./art.mjs";

const extraDefs = `<pattern id="cardWeave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="rgba(255,255,255,.035)"/><rect x="4" y="4" width="4" height="4" fill="rgba(255,255,255,.035)"/></pattern>
<linearGradient id="cardSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#e9cf86" stop-opacity=".12"/></linearGradient>`;
const defs = A.defs().replace("</defs>", extraDefs + "</defs>");

const stand = (cat, name, art, interest, delay = 0) => `
<article class="stand rv" data-cat="${cat}" style="--d:${delay}s">
  <div class="cone" aria-hidden="true"></div>
  <div class="art">${art}</div>
  <div class="ped" aria-hidden="true"></div>
  <div class="plaque">
    <h3>${name}</h3>
    <p class="cat">${cat === "diamonds" ? "Diamonds" : cat[0].toUpperCase() + cat.slice(1)}</p>
    <p class="ph"><span class="tag">Placeholder</span> Specifications &amp; price</p>
    <button class="enq" type="button" data-interest="${interest}">Enquire <span aria-hidden="true">→</span></button>
  </div>
</article>`;

const kase = (n, art, label) => `
<article class="case rv" data-cat="collection" style="--d:${n * 0.1}s">
  <div class="glass" aria-hidden="true"></div>
  <div class="art">${art}</div>
  <div class="ped plinth" aria-hidden="true"></div>
  <div class="plaque">
    <p class="cat">Collection piece ${String(n).padStart(2, "0")}</p>
    <h3>${label}</h3>
    <p class="ph"><span class="tag">Placeholder</span> Name · era · origin · condition</p>
    <button class="enq" type="button" data-interest="Collection pieces">Enquire <span aria-hidden="true">→</span></button>
  </div>
</article>`;

let bolts = "";
for (let i = 0; i < 16; i++) bolts += `<i class="bolt" style="--a:${i * 22.5}deg"></i>`;
let studs = "";
for (let i = 0; i < 24; i++) studs += `<i style="--a:${i * 15}deg"></i>`;

const BOOT = `document.documentElement.classList.add("js");if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("rm")`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>CarbonVault.ai — A private vault. This is not for everyone.</title>
<meta name="description" content="CarbonVault.ai — a private vault of diamonds, precious metals and collection pieces. Request access.">
<meta name="theme-color" content="#08090b">
<meta property="og:type" content="website">
<meta property="og:title" content="CarbonVault.ai — A private vault">
<meta property="og:description" content="Diamonds, precious metals and collection pieces behind a vault door. This is not for everyone. Request access.">
<meta property="og:image" content="/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/CormorantGaramond-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/Inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/styles.css">
<script>${BOOT}</script>
</head>
<body>
${defs}
<a class="skip" href="#vault">Skip to the vault</a>

<header class="nav" id="nav">
  <a class="brand" href="#top" aria-label="CarbonVault.ai — home">
    <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="url(#gGoldFront)" stroke-width="3.5"/><circle cx="32" cy="32" r="21" fill="url(#gFace)"/><path d="M32 16l11 11-11 19-11-19z" fill="none" stroke="url(#gGoldTop)" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 27h22" stroke="url(#gGoldTop)" stroke-width="2"/></svg>
    <span class="wm">Carbon<b>Vault</b><i>.ai</i></span>
  </a>
  <nav class="links" id="links" aria-label="Primary">
    <a href="#vault">The vault</a><a href="#collection">Collection</a><a href="#about">About</a><a href="#access">Access</a><a href="#contact">Contact</a>
  </nav>
  <a class="btn btn-gold btn-sm nav-cta" href="#access">Request access</a>
  <button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="links" aria-label="Menu"><span></span><span></span></button>
</header>

<main id="top">
<!-- ============ GATE: the vault door ============ -->
<section class="gate" id="gate" aria-label="CarbonVault.ai">
  <div class="stage" id="stage">
    <div class="ambient" aria-hidden="true"></div>

    <div class="interior" aria-hidden="true">
      <div class="wall"></div>
      <div class="rays"></div>
      <div class="int-gem">${A.bigDiamond()}</div>
      <div class="int-floor"></div>
    </div>

    <div class="portal" aria-hidden="true">
      <div class="frame"><div class="studs">${studs}</div></div>
      <div class="door">
        <div class="face"></div>
        <div class="carbon-ring"></div>
        <div class="gold-ring"></div>
        <div class="bolts">${bolts}</div>
        <div class="dial" id="dial">${A.dialSvg()}</div>
        <div class="pointer"></div>
        <div class="lamp" id="lamp"><i></i><span id="lampText">Locked</span></div>
        <div class="plate">CARBONVAULT</div>
      </div>
    </div>

    <canvas class="dust" id="dust" aria-hidden="true"></canvas>

    <div class="copy" id="copy">
      <p class="eyebrow"><span class="rule"></span>Private vault · Request access</p>
      <h1 class="wordmark">Carbon<b>Vault</b><i>.ai</i></h1>
      <p class="tag-serif">Diamonds. Precious metals. Pieces that outlast us.</p>
      <p class="not-for">This is not for everyone.</p>
      <div class="cta">
        <a class="btn btn-gold" id="open" href="#vault">Open the vault</a>
        <a class="btn btn-ghost" href="#access">Request access</a>
      </div>
    </div>

    <p class="welcome" id="welcome" aria-hidden="true">You’re inside.<span>Scroll to view the collection</span></p>
    <div class="cue" id="cue" aria-hidden="true"><span></span>Scroll to open</div>
    <div class="fade-bottom" aria-hidden="true"></div>
  </div>
</section>

<!-- ============ THE VAULT: gallery ============ -->
<section class="sec vault" id="vault" aria-labelledby="vault-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>The vault</p>
    <div class="head">
      <h2 id="vault-h" class="rv">Inside, every piece<br>has its own <em>light.</em></h2>
      <p class="lede rv">A first look at the kinds of pieces CarbonVault is built to hold. The artwork is illustrative only; real inventory, specifications and pricing are placeholders until confirmed.</p>
    </div>

    <div class="chips rv" role="group" aria-label="Filter the vault">
      <button type="button" class="chip" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="chip" data-f="diamonds" aria-pressed="false">Diamonds</button>
      <button type="button" class="chip" data-f="gold" aria-pressed="false">Gold</button>
      <button type="button" class="chip" data-f="platinum" aria-pressed="false">Platinum</button>
      <button type="button" class="chip" data-f="silver" aria-pressed="false">Silver</button>
      <button type="button" class="chip" data-f="collection" aria-pressed="false">Collection</button>
    </div>

    <div class="shelf" id="shelf">
      ${stand("diamonds", "Round brilliant diamond", A.brilliant(), "Diamonds", 0)}
      ${stand("diamonds", "Emerald-cut diamond", A.emerald(), "Diamonds", 0.08)}
      ${stand("gold", "Gold bar", A.bar("gold"), "Gold", 0.16)}
      ${stand("gold", "Gold coins", A.coins("gold"), "Gold", 0.24)}
      ${stand("platinum", "Platinum bar", A.bar("plat"), "Platinum", 0.32)}
      ${stand("platinum", "Platinum coins", A.coins("plat"), "Platinum", 0.4)}
      ${stand("silver", "Silver bar", A.bar("silver"), "Silver", 0.48)}
      ${stand("silver", "Silver coins", A.coins("silver"), "Silver", 0.56)}
    </div>
    <p class="note rv" id="empty" hidden>Nothing on this shelf yet.</p>
  </div>
</section>

<section class="sec cases" id="collection" aria-labelledby="col-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>Collection</p>
    <div class="head">
      <h2 id="col-h" class="rv">Behind glass. <em>Pieces with a past.</em></h2>
      <p class="lede rv">Real collection items will live in these cases. The three below are placeholder slots with illustrative artwork — no real item, history or value is claimed.</p>
    </div>
    <div class="caseRow" id="caseRow">
      ${kase(1, A.watch(), "[Item name — placeholder]")}
      ${kase(2, A.key(), "[Item name — placeholder]")}
      ${kase(3, A.medal(), "[Item name — placeholder]")}
    </div>
  </div>
</section>

<!-- ============ ABOUT ============ -->
<section class="sec about" id="about" aria-labelledby="about-h">
  <div class="wrap two">
    <div>
      <p class="eyebrow rv"><span class="rule"></span>About</p>
      <h2 id="about-h" class="rv">A vault is a promise <em>kept quietly.</em></h2>
      <p class="lede rv">CarbonVault.ai is an independent company founded by Dillon Alfinito.</p>
      <p class="body rv"><span class="tag">Placeholder</span> [Company description to come: what CarbonVault offers, who it serves, how membership works, and what makes it different. Dillon to provide.]</p>
      <div class="team rv" aria-label="Team">
        <div class="person"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="url(#gSteel)"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20z" fill="url(#gSteel)"/></svg></div><div><h3>Dillon Alfinito</h3><p>Founder</p></div></div>
        <div class="person ghost"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg></div><div><h3>[Team member]</h3><p><span class="tag">Placeholder</span></p></div></div>
        <div class="person ghost"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M10 58c2-14 12-20 22-20s20 6 22 20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg></div><div><h3>[Team member]</h3><p><span class="tag">Placeholder</span></p></div></div>
      </div>
    </div>
    <aside class="facts rv" aria-label="Company facts">
      <h3>The company</h3>
      <dl>
        <div><dt>Name</dt><dd>CarbonVault.ai</dd></div>
        <div><dt>Founder</dt><dd>Dillon Alfinito</dd></div>
        <div><dt>Status</dt><dd>Independent company</dd></div>
        <div><dt>Founded</dt><dd><span class="tag">Placeholder</span> [Year]</dd></div>
        <div><dt>Headquarters</dt><dd><span class="tag">Placeholder</span> [City, country]</dd></div>
        <div><dt>Focus</dt><dd><span class="tag">Placeholder</span> [Diamonds · metals · collection — to confirm]</dd></div>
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
        <div class="sel"><select id="f-interest" name="interest"><option value="">Select (optional)</option><option>Diamonds</option><option>Gold</option><option>Platinum</option><option>Silver</option><option>Collection pieces</option><option>Partnership</option><option>Press</option><option>Something else</option></select></div>
        <p class="err" id="e-interest" role="alert"></p></div>
      <div class="field"><label for="f-message">Message <span class="opt">(optional)</span></label><textarea id="f-message" name="message" rows="4" maxlength="1500"></textarea></div>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
      <label class="check"><input type="checkbox" id="f-consent" name="consent"><span class="box" aria-hidden="true"></span><span>I agree to be contacted about my request.</span></label>
      <p class="err" id="e-consent" role="alert"></p>
      <button class="btn btn-gold btn-block" id="submit" type="submit">Request access</button>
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
        <a class="brand" href="#top" aria-label="CarbonVault.ai — back to top">
          <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="url(#gGoldFront)" stroke-width="3.5"/><circle cx="32" cy="32" r="21" fill="url(#gFace)"/><path d="M32 16l11 11-11 19-11-19z" fill="none" stroke="url(#gGoldTop)" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 27h22" stroke="url(#gGoldTop)" stroke-width="2"/></svg>
          <span class="wm">Carbon<b>Vault</b><i>.ai</i></span></a>
        <p class="small">A private vault. This is not for everyone.</p>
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
        <ul class="plain"><li><a href="#vault">The vault</a></li><li><a href="#collection">Collection</a></li><li><a href="#about">About</a></li><li><a href="#access">Request access</a></li></ul>
      </div>
    </div>
    <p class="legal">© <span id="yr">2026</span> CarbonVault.ai. All rights reserved. <span class="tag">Placeholder</span> [Terms · Privacy — to come]. Artwork on this site is illustrative; nothing here is an offer to sell or a statement of value.</p>
  </div>
</footer>
<script src="/app.js" defer></script>
</body>
</html>
`;
writeFileSync(new URL("../public/index.html", import.meta.url), html);
console.log("public/index.html", html.length, "bytes");

// CSP: allow exactly this inline boot script by hash, nothing else inline for scripts.
const hash = createHash("sha256").update(BOOT).digest("base64");
const hp = new URL("../public/_headers", import.meta.url);
let h = readFileSync(hp, "utf8").replace(/script-src '[^;]*'(?: 'sha256-[^']*')?;/, `script-src 'self' 'sha256-${hash}';`);
writeFileSync(hp, h);
console.log("CSP hash", hash);
