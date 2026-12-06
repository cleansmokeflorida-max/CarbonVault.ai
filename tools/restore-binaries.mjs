// Binary assets (fonts, images, og image) are stored as base64 text in ./binaries so the repo is text-only.
// This restores them into ./public. Runs automatically before `npm run dev` / `npm run deploy`.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
const src = new URL("../binaries/", import.meta.url);
const put = (rel, b64) => {
  const dest = new URL(`../public/${rel}`, import.meta.url);
  mkdirSync(dirname(dest.pathname), { recursive: true });
  writeFileSync(dest, Buffer.from(b64.trim(), "base64"));
};
let n = 0;
for (const f of readdirSync(src)) {
  if (f.endsWith(".json")) {
    for (const [rel, b64] of Object.entries(JSON.parse(readFileSync(new URL(f, src), "utf8")))) { put(rel, b64); n++; }
  } else if (f.endsWith(".b64")) {
    const name = f.replace(/\.b64$/, "");
    put(name.endsWith(".woff2") ? `fonts/${name}` : name, readFileSync(new URL(f, src), "utf8")); n++;
  }
}
console.log(`binaries restored (${n} files)`);
