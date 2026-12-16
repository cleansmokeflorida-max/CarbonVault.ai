import { readFileSync, existsSync } from "node:fs";

const brand = readFileSync(new URL("../public/brand.js", import.meta.url), "utf8");
const label = brand.match(/TECH_SESH_LABEL = "([^"]+)"/);
if (!label) throw new Error("TECH_SESH_LABEL missing from public/brand.js");
const name = label[1];
const tech = readFileSync(new URL("../public/tech-sesh/index.html", import.meta.url), "utf8");
if (!tech.includes(`data-tech-label>${name}<`) && !tech.includes(`data-tech-label">${name}<`)) {
  throw new Error(`tech-sesh page fallback must match ${name}`);
}
const routes = [
  "public/index.html",
  "public/collection/index.html",
  "public/smoke-sesh/index.html",
  "public/smoked-7v7/video-game/index.html",
  "public/smoked-7v7/card-game/index.html",
  "public/tech-sesh/index.html",
];
for (const rel of routes) {
  if (!existsSync(new URL("../" + rel, import.meta.url))) throw new Error("missing " + rel);
}
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
if (!app.includes('const openBtn = $("#open")')) throw new Error("app.js #open guard missing");
if (app.includes('addEventListener("wheel"')) throw new Error("collection chart still captures wheel");
const ui = readFileSync(new URL("../experience/ui.js", import.meta.url), "utf8");
if (ui.includes("fetch(")) throw new Error("tour ui must not fetch");
const card = readFileSync(new URL("../public/smoked-7v7/card-game/index.html", import.meta.url), "utf8");
if (card.includes("fetch(")) throw new Error("card page must not fetch");
const smoke = readFileSync(new URL("../public/smoke-sesh/index.html", import.meta.url), "utf8");
if (!smoke.includes("disabled")) throw new Error("smoke sesh actions must be disabled");
console.log("static checks ok", name);
