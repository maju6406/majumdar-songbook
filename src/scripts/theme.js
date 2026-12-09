const order = ["system", "light", "dark"];
const btn = document.getElementById("theme-toggle");

function apply(mode) {
  const root = document.documentElement;
  if (mode === "system") {
    delete root.dataset.theme;
    localStorage.removeItem("theme");
  } else {
    root.dataset.theme = mode;
    localStorage.setItem("theme", mode);
  }
  btn?.setAttribute("aria-label", `Theme: ${mode}`);
  btn?.setAttribute("title", `Theme: ${mode}`);
}

if (btn) {
  apply(localStorage.getItem("theme") || "system");
  btn.addEventListener("click", () => {
    const current = localStorage.getItem("theme") || "system";
    apply(order[(order.indexOf(current) + 1) % order.length]);
  });
}
