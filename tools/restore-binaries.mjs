// Binary assets (fonts, og image) are stored as base64 text in ./binaries so the repo is text-only.
// This restores them into ./public. Runs automatically before `npm run dev` / `npm run deploy`.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
const src = new URL("../binaries/", import.meta.url);
for (const f of readdirSync(src).filter((n) => n.endsWith(".b64"))) {
  const name = f.replace(/\.b64$/, "");
  const dest = new URL(name.endsWith(".woff2") ? `../public/fonts/${name}` : `../public/${name}`, import.meta.url);
  mkdirSync(new URL("../public/fonts/", import.meta.url), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(new URL(f, src), "utf8").trim(), "base64"));
}
console.log("binaries restored");
