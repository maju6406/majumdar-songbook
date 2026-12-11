const toggle = document.getElementById("snow-toggle");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let layer = null;

function start() {
  if (layer) return;
  layer = document.createElement("div");
  layer.className = "snow";
  layer.setAttribute("aria-hidden", "true");
  const count = document.querySelector(".song") ? 18 : 36;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("i");
    const size = 2 + Math.random() * 4;
    flake.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
      `opacity:${0.4 + Math.random() * 0.5};animation-duration:${9 + Math.random() * 9}s,${3 + Math.random() * 3}s;` +
      `animation-delay:-${Math.random() * 18}s,-${Math.random() * 6}s`;
    layer.append(flake);
  }
  document.body.prepend(layer);
}

function stop() {
  layer?.remove();
  layer = null;
}

function apply(on) {
  toggle?.setAttribute("aria-pressed", String(on));
  on && !still.matches ? start() : stop();
}

let hold;
let longPressed = false;
const openGame = () => import("./sleigh.js").then((m) => m.openSleigh(toggle));
const cancelHold = () => clearTimeout(hold);

apply(localStorage.getItem("snow") !== "off");
toggle?.addEventListener("pointerdown", () => {
  longPressed = false;
  hold = setTimeout(() => {
    longPressed = true;
    navigator.vibrate?.(30);
  }, 600);
});
toggle?.addEventListener("pointerup", () => {
  cancelHold();
  if (longPressed) openGame();
});
for (const type of ["pointerleave", "pointercancel"]) toggle?.addEventListener(type, cancelHold);
toggle?.addEventListener("contextmenu", (e) => e.preventDefault());
toggle?.addEventListener("keydown", () => (longPressed = false));
toggle?.addEventListener("click", (e) => {
  if (longPressed) return (longPressed = false);
  if (e.shiftKey) return openGame();
  const on = toggle.getAttribute("aria-pressed") !== "true";
  localStorage.setItem("snow", on ? "on" : "off");
  apply(on);
});
still.addEventListener("change", () => apply(localStorage.getItem("snow") !== "off"));
