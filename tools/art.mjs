// Original SVG art for CarbonVault.ai. Gradients live in one shared <defs> block (see defs()).
const R = (n) => Math.round(n * 10) / 10;

export const defs = () => `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<linearGradient id="gGoldTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f0d27a"/><stop offset="1" stop-color="#c9a24a"/></linearGradient>
<linearGradient id="gGoldFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c35f"/><stop offset=".5" stop-color="#c39a3c"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient>
<linearGradient id="gGoldSide" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a88126"/><stop offset="1" stop-color="#5e4511"/></linearGradient>
<linearGradient id="gPlatTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e3e7ee"/><stop offset="1" stop-color="#b9c0cb"/></linearGradient>
<linearGradient id="gPlatFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dee6"/><stop offset=".5" stop-color="#a9b1bd"/><stop offset="1" stop-color="#7b8390"/></linearGradient>
<linearGradient id="gPlatSide" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8c94a1"/><stop offset="1" stop-color="#4f5662"/></linearGradient>
<linearGradient id="gSilverTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f7f9"/><stop offset=".5" stop-color="#cfd3da"/><stop offset="1" stop-color="#9aa1ac"/></linearGradient>
<linearGradient id="gSilverFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfc4cc"/><stop offset=".5" stop-color="#8f96a1"/><stop offset="1" stop-color="#626a76"/></linearGradient>
<linearGradient id="gSilverSide" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#737b87"/><stop offset="1" stop-color="#3f454f"/></linearGradient>
<linearGradient id="gGemA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9d6f5"/></linearGradient>
<linearGradient id="gGemB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f5ff"/><stop offset="1" stop-color="#6fb2e0"/></linearGradient>
<linearGradient id="gGemC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9fb"/><stop offset="1" stop-color="#3d86bd"/></linearGradient>
<linearGradient id="gGemD" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8cc7ee"/><stop offset="1" stop-color="#f4fbff"/></linearGradient>
<linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3e8ee"/><stop offset=".5" stop-color="#8a929e"/><stop offset="1" stop-color="#3a4049"/></linearGradient>
<linearGradient id="gCarbon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2342"/><stop offset="1" stop-color="#0a0714"/></linearGradient>
<linearGradient id="gViolet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d5ff"/><stop offset=".45" stop-color="#a855f7"/><stop offset="1" stop-color="#5b21b6"/></linearGradient>
<linearGradient id="gChrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#9ea3ba"/><stop offset=".55" stop-color="#e7e9f6"/><stop offset=".8" stop-color="#5b5f7a"/><stop offset="1" stop-color="#cfd2e6"/></linearGradient>
<radialGradient id="gDial" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#4a3f78"/><stop offset=".6" stop-color="#241c42"/><stop offset="1" stop-color="#0d0919"/></radialGradient>
<radialGradient id="gFace" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a2048"/><stop offset="1" stop-color="#07050e"/></radialGradient>
</defs></svg>`;

const shadow = `<ellipse cx="100" cy="118" rx="84" ry="8" fill="rgba(0,0,0,.55)"/>`;
const wrap = (inner, cls = "piece") => `<svg class="${cls}" viewBox="0 0 200 130" aria-hidden="true" focusable="false">${inner}</svg>`;

export function bar(m) {
  const T = { gold: ["gGoldTop", "gGoldFront", "gGoldSide"], plat: ["gPlatTop", "gPlatFront", "gPlatSide"], silver: ["gSilverTop", "gSilverFront", "gSilverSide"] }[m];
  return wrap(`${shadow}
<polygon points="156,80 182,54 190,82 164,108" fill="url(#${T[2]})"/>
<polygon points="20,80 156,80 164,108 12,108" fill="url(#${T[1]})"/>
<polygon points="20,80 156,80 182,54 46,54" fill="url(#${T[0]})"/>
<polygon points="34,76 142,76 162,58 54,58" fill="none" stroke="rgba(60,40,6,.28)" stroke-width="1"/>
<polygon points="20,80 156,80 182,54 46,54" fill="#fff" opacity=".12"/>
<polygon points="26,80 70,80 96,54 52,54" fill="#fff" opacity=".22"/>
<polyline points="20,80 156,80 182,54" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"/>
<text x="92" y="72" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="15" letter-spacing="4" fill="rgba(40,28,6,.55)" transform="skewX(-38) translate(44 0)">CV</text>`);
}

function stack(cx, baseY, n, side, top, rx = 30, ry = 9, th = 5.5) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const y = baseY - i * th;
    s += `<rect x="${cx - rx}" y="${y - th}" width="${rx * 2}" height="${th}" fill="url(#${side})"/><ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${side})"/>`;
    if (i === n - 1) {
      s += `<ellipse cx="${cx}" cy="${y - th}" rx="${rx}" ry="${ry}" fill="url(#${top})"/><ellipse cx="${cx}" cy="${y - th}" rx="${R(rx * 0.78)}" ry="${R(ry * 0.78)}" fill="none" stroke="rgba(60,40,6,.35)"/><path d="M${cx} ${y - th - 3.4}l3.6 3.4-3.6 3.4-3.6-3.4z" fill="rgba(60,40,6,.4)"/><ellipse cx="${R(cx - rx * 0.35)}" cy="${y - th - 2}" rx="${R(rx * 0.35)}" ry="${R(ry * 0.22)}" fill="#fff" opacity=".35"/>`;
    } else {
      s += `<path d="M${cx - rx} ${y - th + 1}q${rx} ${ry * 1.7} ${rx * 2} 0" fill="none" stroke="rgba(0,0,0,.2)"/>`;
    }
  }
  // reeded edge
  const h = n * th;
  for (let k = -rx + 4; k < rx; k += 5) s += `<path d="M${cx + k} ${baseY - h + 1}v${h - 1}" stroke="rgba(0,0,0,.14)" stroke-width="1"/>`;
  return s;
}
export function coins(m) {
  const T = { gold: ["gGoldSide", "gGoldTop"], silver: ["gSilverFront", "gSilverTop"], plat: ["gPlatFront", "gPlatTop"] }[m];
  return wrap(`${shadow}${stack(54, 108, 5, T[0], T[1], 29, 8.5)}${stack(112, 112, 9, T[0], T[1], 29, 8.5)}${stack(160, 104, 3, T[0], T[1], 24, 7, 5)}`);
}

export function brilliant() {
  const f = (p, g, o = 1) => `<polygon points="${p}" fill="url(#${g})" opacity="${o}" stroke="rgba(255,255,255,.75)" stroke-width=".8" stroke-linejoin="round"/>`;
  return wrap(`<ellipse cx="100" cy="119" rx="52" ry="6" fill="rgba(0,0,0,.55)"/>
<g transform="translate(36 6) scale(.64)">
${f("10,70 55,25 55,70", "gGemB")}${f("55,25 100,25 100,70 55,70", "gGemA")}${f("100,25 145,25 145,70 100,70", "gGemD")}${f("145,25 190,70 145,70", "gGemC")}
${f("10,70 55,70 100,172", "gGemC")}${f("55,70 100,70 100,172", "gGemA", .95)}${f("100,70 145,70 100,172", "gGemB")}${f("145,70 190,70 100,172", "gGemC", .95)}
<polygon points="55,25 145,25 190,70 10,70" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.2"/>
</g>
<g class="spark"><path d="M70 22v14M63 29h14" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M138 18v10M133 23h10" stroke="#fff" stroke-width="1.2" stroke-linecap="round" style="--sd:.9s"/><circle cx="104" cy="34" r="2" fill="#fff"/></g>`, "piece gem");
}
export function emerald() {
  const oct = (x, y, w, h, c) => `${x + c},${y} ${x + w - c},${y} ${x + w},${y + c} ${x + w},${y + h - c} ${x + w - c},${y + h} ${x + c},${y + h} ${x},${y + h - c} ${x},${y + c}`;
  const P = (pts, g, o = 1) => `<polygon points="${pts}" fill="url(#${g})" opacity="${o}" stroke="rgba(255,255,255,.7)" stroke-width=".8" stroke-linejoin="round"/>`;
  return wrap(`<ellipse cx="100" cy="119" rx="46" ry="6" fill="rgba(0,0,0,.55)"/>
<g transform="rotate(-8 100 62)">
${P(oct(60, 10, 80, 104, 20), "gGemC")}${P(oct(68, 20, 64, 84, 15), "gGemB")}${P(oct(76, 30, 48, 64, 11), "gGemD")}${P(oct(84, 40, 32, 44, 7), "gGemA")}
<path d="M60 30L84 40M140 30L116 40M60 94L84 84M140 94L116 84M80 10L76 30M120 10L124 30M80 114L76 94M120 114L124 94" stroke="rgba(255,255,255,.65)" stroke-width=".8"/>
<polygon points="${oct(84, 40, 32, 44, 7)}" fill="#fff" opacity=".18"/><polygon points="84,40 100,40 84,62" fill="#fff" opacity=".5"/>
</g><g class="spark"><path d="M58 18v14M51 25h14" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M146 84v10M141 89h10" stroke="#fff" stroke-width="1.2" stroke-linecap="round" style="--sd:1.2s"/></g>`, "piece gem");
}

export function watch() {
  let ticks = "";
  for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; const r1 = i % 3 ? 26 : 23, r2 = 29.5; ticks += `<path d="M${R(100 + r1 * Math.sin(a))} ${R(62 - r1 * Math.cos(a))}L${R(100 + r2 * Math.sin(a))} ${R(62 - r2 * Math.cos(a))}" stroke="#e9d9a3" stroke-width="${i % 3 ? 1 : 2}" stroke-linecap="round"/>`; }
  return wrap(`<ellipse cx="100" cy="120" rx="48" ry="6" fill="rgba(0,0,0,.5)"/>
<rect x="84" y="2" width="32" height="28" rx="5" fill="url(#gCarbon)" stroke="rgba(224,190,100,.35)"/><rect x="84" y="94" width="32" height="28" rx="5" fill="url(#gCarbon)" stroke="rgba(224,190,100,.35)"/>
<rect x="136" y="56" width="7" height="12" rx="2" fill="url(#gGoldFront)"/>
<circle cx="100" cy="62" r="40" fill="url(#gGoldFront)"/><circle cx="100" cy="62" r="40" fill="none" stroke="url(#gGoldTop)" stroke-width="2"/><circle cx="100" cy="62" r="35" fill="url(#gSteel)"/><circle cx="100" cy="62" r="32" fill="url(#gFace)"/>
${ticks}<path d="M100 62L100 40" stroke="#f3e6b8" stroke-width="2" stroke-linecap="round"/><path d="M100 62L116 70" stroke="#f3e6b8" stroke-width="2.4" stroke-linecap="round"/><circle cx="100" cy="62" r="2.6" fill="url(#gGoldTop)"/><path d="M100 62L100 33" stroke="#c0392b" stroke-width=".8" transform="rotate(48 100 62)"/>
<path d="M72 44a36 36 0 0 1 22-14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`);
}
export function key() {
  return wrap(`<ellipse cx="100" cy="120" rx="58" ry="6" fill="rgba(0,0,0,.5)"/>
<g transform="rotate(-24 100 64)">
<circle cx="52" cy="64" r="22" fill="none" stroke="url(#gGoldTop)" stroke-width="8"/><circle cx="52" cy="64" r="9" fill="none" stroke="url(#gGoldFront)" stroke-width="5"/>
<circle cx="52" cy="64" r="22" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-dasharray="2 5"/>
<rect x="72" y="60" width="86" height="8" rx="3" fill="url(#gGoldFront)"/><rect x="72" y="60" width="86" height="3" rx="1.5" fill="#fff" opacity=".35"/>
<rect x="78" y="56" width="5" height="16" rx="2" fill="url(#gGoldTop)"/><rect x="90" y="57" width="4" height="14" rx="2" fill="url(#gGoldTop)"/>
<path d="M140 68v14h6v-6h4v8h6V68z" fill="url(#gGoldFront)"/></g>`);
}
export function medal() {
  let rays = ""; for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; rays += `<path d="M${R(100 + 12 * Math.sin(a))} ${R(78 - 12 * Math.cos(a))}L${R(100 + 22 * Math.sin(a))} ${R(78 - 22 * Math.cos(a))}" stroke="rgba(60,40,6,.45)" stroke-width="1.6" stroke-linecap="round"/>`; }
  return wrap(`<ellipse cx="100" cy="122" rx="40" ry="5" fill="rgba(0,0,0,.5)"/>
<path d="M76 4L100 50L124 4Z" fill="url(#gCarbon)" stroke="rgba(224,190,100,.4)"/><path d="M92 4L100 20L108 4" fill="none" stroke="url(#gGoldTop)" stroke-width="2"/>
<circle cx="100" cy="78" r="38" fill="url(#gGoldFront)"/><circle cx="100" cy="78" r="38" fill="none" stroke="url(#gGoldTop)" stroke-width="2.5"/><circle cx="100" cy="78" r="30" fill="url(#gGoldTop)" stroke="rgba(60,40,6,.35)"/>
${rays}<path d="M100 66l9 12-9 14-9-14z" fill="rgba(255,255,255,.55)" stroke="rgba(60,40,6,.4)"/><path d="M82 62a28 28 0 0 1 14-10" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`);
}

// Pieces for the vault door -----------------------------------------------------------------
export function dialSvg() {
  let t = "";
  for (let i = 0; i < 100; i++) {
    const a = (i * 3.6 * Math.PI) / 180, major = i % 10 === 0, mid = i % 5 === 0;
    const r1 = major ? 122 : mid ? 127 : 131, r2 = 137;
    t += `<path d="M${R(150 + r1 * Math.sin(a))} ${R(150 - r1 * Math.cos(a))}L${R(150 + r2 * Math.sin(a))} ${R(150 - r2 * Math.cos(a))}" stroke="${major ? "#d8b4fe" : "#c9cde0"}" stroke-width="${major ? 2 : 1}" stroke-linecap="round"/>`;
    if (major) t += `<text x="${R(150 + 108 * Math.sin(a))}" y="${R(150 - 108 * Math.cos(a) + 4)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="#ede9fe">${i}</text>`;
  }
  return `<svg viewBox="0 0 300 300" aria-hidden="true" focusable="false"><circle cx="150" cy="150" r="146" fill="url(#gDial)" stroke="url(#gChrome)" stroke-width="2.5"/><circle cx="150" cy="150" r="140" fill="none" stroke="rgba(167,139,250,.35)"/>${t}
<circle cx="150" cy="150" r="82" fill="url(#gFace)" stroke="rgba(167,139,250,.7)" stroke-width="1.5"/>
<g fill="none" stroke="url(#gChrome)" stroke-width="7" stroke-linecap="round"><path d="M150 150L150 78"/><path d="M150 150L212 186"/><path d="M150 150L88 186"/></g>
<g fill="url(#gViolet)"><circle cx="150" cy="74" r="8"/><circle cx="215" cy="188" r="8"/><circle cx="85" cy="188" r="8"/></g>
<circle cx="150" cy="150" r="30" fill="url(#gGoldFront)" stroke="url(#gGoldTop)" stroke-width="2"/><circle cx="150" cy="150" r="22" fill="url(#gFace)"/>
<path d="M150 134l12 12-12 18-12-18z" fill="none" stroke="url(#gGoldTop)" stroke-width="2" stroke-linejoin="round"/><path d="M138 146h24" stroke="url(#gGoldTop)" stroke-width="1.5"/></svg>`;
}

export function bigDiamond() {
  const f = (p, g, o = 1) => `<polygon points="${p}" fill="url(#${g})" opacity="${o}" stroke="rgba(255,255,255,.8)" stroke-width="1" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 200 180" aria-hidden="true" focusable="false">
${f("10,70 55,25 55,70", "gGemB")}${f("55,25 100,25 100,70 55,70", "gGemA")}${f("100,25 145,25 145,70 100,70", "gGemD")}${f("145,25 190,70 145,70", "gGemC")}
${f("10,70 55,70 100,172", "gGemC")}${f("55,70 100,70 100,172", "gGemA", .95)}${f("100,70 145,70 100,172", "gGemB")}${f("145,70 190,70 100,172", "gGemC", .95)}
<polygon points="55,25 145,25 190,70 10,70" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`;
}

export function membershipCard() {
  return `<svg viewBox="0 0 400 252" aria-hidden="true" focusable="false">
<rect x="1" y="1" width="398" height="250" rx="18" fill="url(#gCarbon)" stroke="url(#gViolet)" stroke-width="1.5"/>
<rect x="1" y="1" width="398" height="250" rx="18" fill="url(#cardWeave)"/>
<rect x="8" y="8" width="384" height="236" rx="12" fill="none" stroke="rgba(167,139,250,.35)"/>
<g transform="translate(34 34)"><circle cx="16" cy="16" r="14" fill="none" stroke="url(#gViolet)" stroke-width="2"/><path d="M16 6l8 8-8 13-8-13z" fill="none" stroke="#eef2f7" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 14h16" stroke="#eef2f7" stroke-width="1.2"/></g>
<text x="76" y="58" font-family="Cormorant Garamond,serif" font-size="22" font-weight="600" fill="url(#gChrome)" letter-spacing="1">CarbonVault</text>
<text x="366" y="56" text-anchor="end" font-family="Inter,sans-serif" font-size="9" font-weight="600" letter-spacing="3" fill="#aeb2bc">MEMBER</text>
<rect x="34" y="110" width="52" height="38" rx="6" fill="url(#gGoldFront)" stroke="rgba(255,255,255,.4)"/><path d="M34 129h52M60 110v38M34 119h14M72 119h14M34 139h14M72 139h14" stroke="rgba(60,40,6,.45)" fill="none"/>
<text x="34" y="190" font-family="Inter,sans-serif" font-size="15" font-weight="500" letter-spacing="5" fill="#dfe3ea">No. ····  ····</text>
<text x="34" y="222" font-family="Inter,sans-serif" font-size="10" font-weight="600" letter-spacing="3" fill="#8a8f9b">YOUR NAME HERE</text>
<g transform="translate(300 150)"><path d="M40 6l34 34-34 58-34-58z" fill="none" stroke="url(#gViolet)" stroke-opacity=".95" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 40h68M40 6l-12 34 12 58 12-58z" stroke="url(#gViolet)" stroke-opacity=".6" fill="none"/></g>
<rect x="1" y="1" width="398" height="250" rx="18" fill="url(#cardSheen)"/>
</svg>`;
}

export function crown() {
  return wrap(`<ellipse cx="100" cy="118" rx="60" ry="7" fill="rgba(0,0,0,.55)"/>
<path d="M40 100V54l30 22 30-36 30 36 30-22v46z" fill="url(#gGoldFront)" stroke="url(#gGoldTop)" stroke-width="2" stroke-linejoin="round"/>
<path d="M40 100V54l30 22 30-36 30 36 30-22v46z" fill="url(#gGoldTop)" opacity=".18"/>
<rect x="38" y="96" width="124" height="16" rx="4" fill="url(#gGoldTop)" stroke="rgba(60,40,6,.35)"/>
<circle cx="40" cy="48" r="6" fill="url(#gGoldTop)"/><circle cx="100" cy="34" r="7" fill="url(#gGoldTop)"/><circle cx="160" cy="48" r="6" fill="url(#gGoldTop)"/>
<circle cx="68" cy="104" r="4.5" fill="url(#gViolet)"/><circle cx="100" cy="104" r="5.5" fill="url(#gGemC)"/><circle cx="132" cy="104" r="4.5" fill="url(#gViolet)"/>
<path d="M52 70l4 22M148 70l-4 22" stroke="rgba(255,255,255,.45)" stroke-width="1.5" stroke-linecap="round"/>
<path d="M74 66l6-8" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`);
}
export const miniCrown = () => `<svg viewBox="0 0 40 24" aria-hidden="true" focusable="false"><path d="M4 20V8l8 6 8-10 8 10 8-6v12z" fill="url(#gGoldFront)" stroke="url(#gGoldTop)" stroke-width="1.2" stroke-linejoin="round"/><circle cx="4" cy="6" r="2" fill="url(#gGoldTop)"/><circle cx="20" cy="2.5" r="2.2" fill="url(#gGoldTop)"/><circle cx="36" cy="6" r="2" fill="url(#gGoldTop)"/></svg>`;
export const miniGem = () => `<svg viewBox="0 0 40 34" aria-hidden="true" focusable="false"><polygon points="2,12 11,2 29,2 38,12 20,32" fill="url(#gGemA)" stroke="rgba(255,255,255,.9)" stroke-width="1" stroke-linejoin="round"/><polygon points="2,12 38,12 20,32" fill="url(#gGemC)" opacity=".85"/><path d="M11 2l9 10 9-10M20 12v20" stroke="rgba(255,255,255,.7)" fill="none" stroke-width=".8"/></svg>`;
