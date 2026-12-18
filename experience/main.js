import { bootUi } from "./ui.js";

bootUi();

function showGlFailure(err) {
  console.error(err);
  document.documentElement.classList.add("no-gl");
  const note = document.querySelector("#gl-note");
  const message = err && err.message ? err.message : "WebGL failed";
  if (note) {
    note.hidden = false;
    note.textContent = "3D preview unavailable: " + message + ". The text tour still works. Turn the wheel below.";
  }
}

const reduced = document.documentElement.classList.contains("rm");
if (reduced) {
  document.documentElement.classList.add("no-gl");
  const note = document.querySelector("#gl-note");
  if (note) {
    note.hidden = false;
    note.textContent = "Motion is reduced, so the 3D tour stays still. The text tour and the wheel still work.";
  }
} else {
  let begun = false;
  const start = () => {
    if (begun) return;
    begun = true;
    import("./world.js")
      .then((mod) => mod.start())
      .catch(showGlFailure);
  };
  addEventListener("pointerdown", start);
  addEventListener("keydown", start);
  addEventListener("scroll", start, { passive: true });
  setTimeout(start, 8000);
}
