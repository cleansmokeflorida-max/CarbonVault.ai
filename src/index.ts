// CarbonVault.ai — Cloudflare Worker. Static site is served from ./public via the ASSETS binding;
// this Worker only handles /api/*.

export interface Env {
  ASSETS: Fetcher;
  REQUESTS_KV?: KVNamespace;
  REQUESTS_PER_HOUR?: string;
  ADMIN_TOKEN?: string;
}

const INTERESTS = ["Graded cards & TCG", "Creator DNA", "Diamonds", "Gold & metals", "Crowns & treasures", "Partnership", "Press", "Something else"];

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "";

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function requestAccess(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, { allow: "POST" });

  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: "forbidden" }, 403);

  if (!(request.headers.get("content-type") || "").includes("application/json"))
    return json({ ok: false, error: "bad_request" }, 400);
  let data: Record<string, unknown>;
  try {
    data = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }

  // Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
  if (clean(data.website, 200)) return json({ ok: true });

  const name = clean(data.name, 120);
  const email = clean(data.email, 200).toLowerCase();
  const interest = clean(data.interest, 40);
  const message = clean(data.message, 1500);
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Please enter a valid email address.";
  if (interest && !INTERESTS.includes(interest)) errors.interest = "Please choose one of the options.";
  if (data.consent !== true) errors.consent = "Please confirm so we can contact you.";
  if (Object.keys(errors).length) return json({ ok: false, error: "validation", fields: errors }, 422);

  if (!env.REQUESTS_KV) return json({ ok: false, error: "storage_unavailable" }, 503);

  // Light per-visitor rate limit: hashed IP + hour bucket (the IP itself is never stored).
  const limit = Math.max(1, parseInt(env.REQUESTS_PER_HOUR || "5", 10) || 5);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const hour = Math.floor(Date.now() / 3_600_000);
  const rlKey = `rl:${(await sha256Hex(`${ip}:${hour}`)).slice(0, 32)}`;
  const used = parseInt((await env.REQUESTS_KV.get(rlKey)) || "0", 10);
  if (used >= limit) return json({ ok: false, error: "rate_limited" }, 429, { "retry-after": "3600" });
  await env.REQUESTS_KV.put(rlKey, String(used + 1), { expirationTtl: 3700 });

  const id = crypto.randomUUID();
  const ts = new Date().toISOString();
  const country = (request as Request & { cf?: { country?: string } }).cf?.country || null;
  // Key sorts by time so the newest are easy to list: req:<ISO time>:<id>
  await env.REQUESTS_KV.put(`req:${ts}:${id}`, JSON.stringify({ id, ts, name, email, interest, message, country }));
  return json({ ok: true });
}

async function adminList(request: Request, env: Env): Promise<Response> {
  const auth = request.headers.get("authorization") || "";
  if (!env.ADMIN_TOKEN || auth !== `Bearer ${env.ADMIN_TOKEN}`) return json({ ok: false, error: "unauthorized" }, 401);
  if (!env.REQUESTS_KV) return json({ ok: false, error: "storage_unavailable" }, 503);
  const list = await env.REQUESTS_KV.list({ prefix: "req:", limit: 200 });
  const items = await Promise.all(list.keys.map(async (k) => JSON.parse((await env.REQUESTS_KV!.get(k.name)) || "null")));
  return json({ ok: true, count: items.length, items: items.reverse() });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/health") return json({ ok: true, service: "carbonvault", kv: Boolean(env.REQUESTS_KV) });
    if (pathname === "/api/request-access") return requestAccess(request, env);
    if (pathname === "/api/admin/requests") return adminList(request, env);
    if (pathname.startsWith("/api/")) return json({ ok: false, error: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
