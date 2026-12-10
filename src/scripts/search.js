const norm = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ");

const input = document.getElementById("q");
const items = [...document.querySelectorAll("#song-list li")].map((li) => ({
  li,
  text: norm(li.dataset.search),
  category: li.dataset.category,
}));
const chips = [...document.querySelectorAll(".chip")];
const empty = document.getElementById("empty");
const surprise = document.getElementById("surprise");
const form = document.getElementById("search-form");
let category = sessionStorage.getItem("category") || "";

// The search box overlaps the hero; give it a solid backdrop once the hero scrolls away.
const hero = document.querySelector(".hero");
if (hero) {
  new IntersectionObserver(([e]) => form.classList.toggle("stuck", !e.isIntersecting), {
    rootMargin: `-${parseFloat(getComputedStyle(form).top) || 0}px 0px 0px 0px`,
  }).observe(hero);
}

function update() {
  const terms = norm(input.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const it of items) {
    const ok =
      (!category || it.category === category) && terms.every((t) => it.text.includes(t));
    it.li.hidden = !ok;
    if (ok) shown++;
  }
  empty.hidden = shown > 0;
  surprise.hidden = shown < 2;
  chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.category === category)));
}

surprise.addEventListener("click", () => {
  const visible = items.filter((it) => !it.li.hidden);
  const pick = visible[Math.floor(Math.random() * visible.length)];
  if (pick) location.href = pick.li.querySelector("a").href;
});

chips.forEach((c) =>
  c.addEventListener("click", () => {
    category = c.dataset.category;
    sessionStorage.setItem("category", category);
    update();
  })
);
input.addEventListener("input", update);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const first = items.find((it) => !it.li.hidden);
  if (first) location.href = first.li.querySelector("a").href;
});
update();
