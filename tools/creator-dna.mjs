// Creator DNA section markup. Imported by build.mjs.
// Interactive zoom explorer is enhanced by public/app.js.

const STEPS = [
  ["Post", "Share work on the Millionaire Marketplace."],
  ["Sell", "A sale is activity on your strain."],
  ["Earn points", "Points accrue to your creator record."],
  ["Level up", "Levels raise your stats and standing."],
  ["Climb the chart", "Higher levels rise on the DNA chart."],
  ["Unlock items", "House items unlock as you climb."],
];

const TIERS = [
  { id: "apex", name: "Apex Strand" },
  { id: "crown", name: "Crown Capsule" },
  { id: "carbon", name: "Carbon Core" },
  { id: "primer", name: "Vault Primer" },
  { id: "seed", name: "Seed Strain" },
];

// Sample creators only — no real names. One example elite card uses a crop of the founder's concept render.
const CREATORS = [
  { id: "sc01", n: "01", tier: "apex", level: 12, points: "48,200", invention: "Helix display stand", elite: "render", slabs: ["Helix display stand study", "Capsule lighting study", "Vault plaque study", "Pedestal geometry", "Ring clasp study"] },
  { id: "sc02", n: "02", tier: "apex", level: 11, points: "40,100", invention: "Carbon clasp", elite: "generic", slabs: ["Carbon clasp v3", "Latch spring", "Finish sample", "Wear test plate"] },
  { id: "sc03", n: "03", tier: "crown", level: 8, points: "21,400", invention: "Crown bezel", elite: "generic", slabs: ["Crown bezel", "Facet map", "Gilding test"] },
  { id: "sc04", n: "04", tier: "crown", level: 7, points: "18,750", invention: "Vault lamp", elite: "generic", slabs: ["Vault lamp", "Diffuser grid", "Stem joint"] },
  { id: "sc05", n: "05", tier: "carbon", level: 5, points: "9,200", invention: "Slab easel", elite: "generic", slabs: ["Slab easel", "Felt pad set"] },
  { id: "sc06", n: "06", tier: "carbon", level: 4, points: "7,100", invention: "Ring stand", elite: "generic", slabs: ["Ring stand", "Base plate"] },
  { id: "sc07", n: "07", tier: "primer", level: 3, points: "3,400", invention: "Label jig", elite: "generic", slabs: ["Label jig"] },
  { id: "sc08", n: "08", tier: "seed", level: 1, points: "800", invention: "First sketch plate", elite: "generic", slabs: ["First sketch plate"] },
];

const ITEMS = [
  { name: "Couch", lead: "Seating for the showcase room.", tiers: [
    { name: "Apex", price: "$8,000–$16,000", blurb: "Luxury sectionals in the range of flagship designer collections." },
    { name: "Carbon", price: "$1,500–$4,000", blurb: "Mid-premium sofas from established furniture houses." },
    { name: "Seed", price: "$400–$900", blurb: "Entry and mid-budget three-seat sofas." },
  ]},
  { name: "Flatscreen TV", lead: "The wall picture in the house.", tiers: [
    { name: "Apex", price: "$3,500–$6,500", blurb: "Large flagship OLED sets, typically 77–83 inches." },
    { name: "Carbon", price: "$1,200–$2,800", blurb: "Mid-premium 55–65 inch OLED and Mini-LED sets." },
    { name: "Seed", price: "$400–$900", blurb: "Capable 4K LED and Mini-LED sets in common living-room sizes." },
  ]},
  { name: "Surround sound", lead: "Immersive audio for the room.", tiers: [
    { name: "Apex", price: "$2,200–$3,000", blurb: "Flagship soundbar with subwoofer and rear speakers as a set." },
    { name: "Carbon", price: "$800–$1,900", blurb: "A premium soundbar, or a soundbar with a matching subwoofer." },
    { name: "Seed", price: "$110–$300", blurb: "Budget 2.1 and compact soundbars." },
  ]},
  { name: "3D printer", lead: "A studio tool for the house.", tiers: [
    { name: "Apex", price: "$2,000–$3,800", blurb: "Large-format or multi-material production printers." },
    { name: "Carbon", price: "$450–$1,200", blurb: "Enclosed mid-range printers for everyday studio work." },
    { name: "Seed", price: "$200–$350", blurb: "Compact entry-level printers." },
  ]},
  { name: "Computer station", lead: "A complete desk: computer plus display.", tiers: [
    { name: "Apex", price: "$6,000–$12,000", blurb: "A professional workstation and a matching 5K or reference display." },
    { name: "Carbon", price: "$1,800–$3,500", blurb: "A mid-range creator or gaming desktop (or compact pro Mac) plus a 27-inch 4K display." },
    { name: "Seed", price: "$700–$1,400", blurb: "An entry desktop or laptop and a basic display." },
  ]},
];

const capEmpty = (label, cls = "") => `
  <div class="mini-cap ${cls}">
    <span class="mini-glass">
      <span class="slab elite-slot"><b>${label}</b><small>Grade —</small></span>
    </span>
    <span class="cap-ring" aria-hidden="true"></span>
  </div>`;

export function creatorDnaSection(pic) {
  const steps = STEPS.map(([t, d], i) => `<li class="step rv" style="--d:${i * 0.06}s"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></li>`).join("");

  const creators = CREATORS.map((c) => {
    const tier = TIERS.find((t) => t.id === c.tier).name;
    const thumb = c.elite === "render"
      ? `<img src="/img/elite-280.webp" srcset="/img/elite-280.webp 280w, /img/elite-560.webp 560w" sizes="56px" width="56" height="84" alt="Concept render: an example elite graded card in a glass capsule. Illustrative only.">`
      : `<span class="ph-card" aria-hidden="true"><i></i></span>`;
    return `<li class="ex-node" data-id="${c.id}" data-tier="${c.tier}">
      <button type="button" class="ex-btn" data-id="${c.id}" aria-label="Sample creator ${c.n}, ${tier}, level ${c.level}. Zoom into this DNA strain.">
        <span class="ex-thumb">${thumb}</span>
        <span class="ex-meta">
          <span class="tag">Sample creator</span>
          <strong>Sample creator ${c.n}</strong>
          <span class="ex-tier">${tier}</span>
          <span class="ex-stats">Level ${c.level} · ${c.points} pts</span>
        </span>
      </button>
    </li>`;
  }).join("");

  const bands = TIERS.map((t) => `<li data-tier="${t.id}">${t.name}</li>`).join("");

  const items = ITEMS.map((it, i) => {
    const tiers = it.tiers.map((t) => `<li class="price-tier" data-tier="${t.name.toLowerCase()}">
      <div><span class="t-name">${t.name}</span><span class="t-price">${t.price}</span></div>
      <p>${t.blurb}</p>
    </li>`).join("");
    return `<article class="item-card rv" style="--d:${i * 0.05}s">
      <h3>${it.name}</h3>
      <p class="item-lead">${it.lead}</p>
      <ol class="price-list">${tiers}</ol>
    </article>`;
  }).join("");

  const data = JSON.stringify({ tiers: TIERS, creators: CREATORS }).replace(/</g, "\\u003c");

  return `
<!-- ============ CREATOR DNA ============ -->
<section class="sec dna" id="creator-dna" aria-labelledby="dna-h">
  <div class="wrap">
    <p class="eyebrow rv"><span class="rule"></span>Creator DNA</p>
    <div class="head">
      <h2 id="dna-h" class="rv">Every creator gets a <em>strain.</em></h2>
      <p class="lede rv">This is the creator feed. Each person has a DNA house — a showcase room for what they post on the Millionaire Marketplace — and a DNA strain, a helix whose center capsule holds their most elite graded card. Post, sell, earn points, climb the chart, and furnish the house. More detail comes later.</p>
    </div>

    <div class="house-split">
      <figure class="house-media rv">
        <div class="vid-stage">
          <img class="vid-poster" src="/video/house-poster.jpg" width="960" height="544" alt="" decoding="async" aria-hidden="true">
          <video id="houseVid" poster="/video/house-poster.jpg" muted playsinline preload="metadata" width="960" height="544" aria-label="An example creator house. A slow move through a vault room of capsules and displays.">
            <source src="/video/house.mp4" type="video/mp4">
          </video>
        </div>
        <figcaption><span class="tag">Example creator house</span> Concept video. Illustrative only — not a live room or a listing.</figcaption>
      </figure>
      <div class="house-copy rv">
        <h3>The DNA house</h3>
        <p>The better a creator, and the more they post and sell, the higher they climb the DNA chart. Points grow level and stats. The house can then take high-value items — starting with a couch, a flatscreen, surround sound, then a 3D printer and a computer station.</p>
        <p class="soon"><span class="tag">Coming soon</span> Anything you post is showcased here from the <strong>Millionaire Marketplace</strong> — a separate page. <span class="soon-link">Millionaire Marketplace (coming soon)</span></p>
      </div>
    </div>

    <div class="house-display">
      <figure class="show rv">
        ${pic("room", "(min-width: 900px) 640px, 100vw", { alt: "Concept render: the inside of a DNA creator house, a glass vault room with a graded card standing on a central pedestal, framed by a crystal helix.", w: 1500, h: 916, fallback: 1000, cls: "show-img" })}
        <figcaption><span class="tag">Most elite card</span> Inside the house, the creator’s most elite graded card stands on display. Concept render — illustrative only; no card, grade or player shown is a real listing.</figcaption>
      </figure>
      <aside class="invent rv" aria-labelledby="inv-h">
        <p class="eyebrow"><span class="rule"></span>DNA strain</p>
        <h3 id="inv-h">Your most popular invention lives here</h3>
        <p>The house holds two honors, kept separate: the most elite card, and the most popular invention posted from the Marketplace.</p>
        <div class="invent-slot">
          <div class="invent-art" aria-hidden="true">
            <span class="invent-glass"><span class="slab"><b>Your invention here</b><small>Most popular · DNA strain</small></span></span>
          </div>
          <p class="ph"><span class="tag">Placeholder</span> The top invention appears in the house beside the elite card. Sample only — no real product is shown.</p>
        </div>
      </aside>
    </div>

    <div class="strain-show">
      <figure class="show rv">
        ${pic("strain", "(min-width: 900px) 640px, 100vw", { alt: "Concept render: a DNA strain of glass capsules, with the most elite graded card in the large center capsule and other slabs spiraling around it.", w: 1500, h: 1150, fallback: 1000, cls: "show-img" })}
        <figcaption><span class="tag">Your DNA strain</span> <span class="tag">Most elite card</span> The center capsule is the elite card; the smaller capsules are the rest of the collection. Concept render — illustrative only.</figcaption>
      </figure>
      <div class="empty-strain rv" aria-label="Empty DNA strain, waiting for an elite card">
        <p class="eyebrow"><span class="rule"></span>Your strain</p>
        <h3>Your elite card here</h3>
        <p class="body">Until a card is placed, the center capsule stays open. Other slabs spiral around it as they are added.</p>
        <div class="empty-helix" aria-hidden="true">
          ${capEmpty("Slot", "sm s1")}${capEmpty("Slot", "sm s2")}
          ${capEmpty("Your elite card here", "hero")}
          ${capEmpty("Slot", "sm s3")}${capEmpty("Slot", "sm s4")}
        </div>
      </div>
    </div>

    <div class="levelup">
      <p class="eyebrow rv"><span class="rule"></span>How you level up</p>
      <ol class="steps">${steps}</ol>
    </div>
  </div>

  <div class="explorer-block" id="dna-chart">
    <div class="wrap">
      <p class="eyebrow rv"><span class="rule"></span>The DNA chart</p>
      <div class="head">
        <h2 id="chart-h" class="rv">Zoom from the helix <em>to the card.</em></h2>
        <p class="lede rv">Level 1 is the chart of creators, banded from Apex Strand at the top to Seed Strain at the base. Click a node to dive into that creator’s strain. Click a card to open it. Scroll or pinch to zoom, press Esc or Back to return. Names below are samples only.</p>
      </div>
    </div>
    <div class="explorer wrap rv" id="explorer" data-level="1">
      <div class="ex-hud">
        <button class="btn btn-ghost btn-sm" id="exBack" type="button" hidden>Back</button>
        <p class="ex-crumb" id="exCrumb">Level 1 · DNA creator chart</p>
        <p class="ex-hint" id="exHint">Click a creator to zoom in · scroll or pinch to zoom</p>
      </div>
      <div class="ex-stage" id="exStage" tabindex="0" role="application" aria-labelledby="chart-h" aria-describedby="exHint">
        <ol class="ex-bands" aria-hidden="true">${bands}</ol>
        <div class="ex-cam" id="exCam">
          <ol class="ex-helix" id="exHelix">${creators}</ol>
          <div class="ex-strain" id="exStrain" hidden></div>
        </div>
      </div>
      <p class="sr" id="exLive" aria-live="polite"></p>
    </div>
  </div>

  <div class="wrap">
    <div class="store" id="house-items">
      <p class="eyebrow rv"><span class="rule"></span>House items</p>
      <div class="head">
        <h2 id="store-h" class="rv">Furnish the house, <em>in tiers.</em></h2>
        <p class="lede rv"><span class="tag">Preview, prices are examples</span> Five starter pieces, each in three tiers from highest to lowest, with real-world price ranges. There is no checkout yet. Prices will be confirmed before anything can be purchased.</p>
      </div>
      <div class="store-grid">${items}</div>
    </div>
  </div>
</section>
<template id="dna-data">${data}</template>
`;
}
