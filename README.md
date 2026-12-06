# CarbonVault.ai

An independent company site: a luxury, high-security **vault** — a vault door you open into a gallery of diamonds, precious metals and collection pieces, with an exclusive-access request flow.

> **Independent of TechSesh.** CarbonVault.ai is its own company and its own repo. It shares a visual language (gunmetal, carbon fibre, gold) with the TechSesh vault theme but nothing else.

## What's real vs. placeholder

| Real | Placeholder (clearly tagged on the page) |
| --- | --- |
| Name: CarbonVault.ai · Founder: Dillon Alfinito · Independent company | Company description, founding year, HQ, focus, patents |
| Vault-door experience, gallery, access form, KV storage | All products, specifications and prices |
| Brand tone: “This is not for everyone.” | Real collection items (3 slots) · team members · membership tiers/benefits |
| | Contact email / press contact / address · Terms · Privacy |

All artwork (diamonds, bars, coins, watch, key, medal, vault door, membership card) is original CSS/SVG and illustrative only. Nothing on the site states a price, purity, provenance or value.

## Stack

- **Cloudflare Worker** (`src/index.ts`, TypeScript) serving static assets from `public/` (Workers Assets). The Worker only runs for `/api/*`.
- **KV** namespace `REQUESTS_KV` stores access requests (`req:<ISO time>:<id>`); a per-visitor hourly rate limit uses hashed IPs (never stored raw).
- No frameworks, no runtime dependencies. Fonts (Cormorant Garamond + Inter) are self-hosted. Strict CSP in `public/_headers`.
- Mobile-first, keyboard accessible, `prefers-reduced-motion` respected (the door stays closed and static; no scroll-jacking).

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
npm run restore      # rebuilds public/fonts + og.jpg from ./binaries (text-only repo); runs automatically before dev/deploy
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
