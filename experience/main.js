import { bootUi } from "./ui.js";

bootUi();

const reduced = document.documentElement.classList.contains("rm");
if (reduced) {
  document.documentElement.classList.add("no-gl");
} else {
  const start = () => {
    import("./world.js")
      .then((mod) => mod.start())
      .catch(() => { document.documentElement.classList.add("no-gl"); });
  };
  const go = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1200 });
    else setTimeout(start, 300);
  };
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}
