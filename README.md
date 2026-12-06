# CarbonVault.ai

An independent company site: a luxury **vault for graded collectibles** (sports cards, Pokémon, TCG) plus vault treasures (diamonds, gold, a crown). A chrome-and-violet vault door opens onto the hero render; a DNA-helix carousel of glass capsules holds placeholder slots (“Your slab here”); a Creator DNA section gives every creator a showcase house and a DNA strain (elite card in the center capsule, other slabs around it), with a three-level zoom explorer on the DNA chart, points-and-level progress, and a preview house-items store; an exclusive-access request flow stores submissions in KV.

> **Independent of TechSesh.** CarbonVault.ai is its own company and its own repo. Theme: deep black, electric violet glow, polished chrome, gold highlights, crystal facets, DNA-helix motifs.

## What's real vs. placeholder

| Real | Placeholder (clearly tagged on the page) |
| --- | --- |
| Name: CarbonVault.ai · Founder: Dillon Alfinito · Independent company | Company description, founding year, HQ, focus, patents |
| Vault-door experience, DNA-helix capsule carousel, Creator DNA explorer, treasures gallery, access form, KV storage | All products, specifications and prices; every capsule slot (“Your slab here”); house-item prices (labeled as examples); sample creators on the DNA chart |
| Brand tone: “This is not for everyone.” | Real collection items (3 slots) · team members · membership tiers/benefits |
| | Contact email / press contact / address · Terms · Privacy |

The two hero/feature images are **concept renders supplied by the founder** (`public/img/hero-*`, `collection-*`). They depict example graded cards, players and characters; they are illustrative only and are not listings or owned items. Replace them with licensed or original art before treating the site as production. Everything else (vault door, helix, capsules, diamonds, bars, coins, crown, membership card) is original CSS/SVG. Nothing on the site states a price, grade, purity, provenance or value.

## Stack

- **Cloudflare Worker** (`src/index.ts`, TypeScript) serving static assets from `public/` (Workers Assets). The Worker only runs for `/api/*`.
- **KV** namespace `REQUESTS_KV` stores access requests (`req:<ISO time>:<id>`); a per-visitor hourly rate limit uses hashed IPs (never stored raw).
- No frameworks, no runtime dependencies. Fonts (Cormorant Garamond + Inter) are self-hosted. Strict CSP in `public/_headers`.
- Mobile-first, keyboard accessible, `prefers-reduced-motion` respected (the door stays closed and static, no auto-spin; the helix only moves on user input).

## API

| Route | Description |
| --- | --- |
| `POST /api/request-access` | JSON `{name, email, interest?, message?, consent:true}` → `{ok:true}`. Validates, honeypot, same-origin check, rate limit. |
| `GET /api/admin/requests` | `Authorization: Bearer $ADMIN_TOKEN` — lists the latest 200 requests. Disabled unless the `ADMIN_TOKEN` secret is set. |
| `GET /api/health` | `{ok:true,service:"carbonvault",kv:true}` |

## Develop

```bash
npm install
npm run dev          # wrangler dev (local KV is simulated)
npm run build        # regenerates public/index.html + CSP hash from tools/
npm run restore      # rebuilds public/fonts, public/img and og.jpg from ./binaries (text-only repo); runs automatically before dev/deploy
npm run typecheck
```

The page is generated from `tools/build.mjs` + `tools/art.mjs` (SVG art). Edit those, run `npm run build`, commit `public/`.

## Deploy

```bash
npx wrangler kv namespace create REQUESTS_KV   # paste the id into wrangler.jsonc
npx wrangler secret put ADMIN_TOKEN            # optional
npx wrangler deploy
```

Custom domain (carbonvault.ai) is **not** purchased yet; add it in the Cloudflare dashboard under the Worker's *Domains & Routes* once registered.
