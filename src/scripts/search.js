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
let category = sessionStorage.getItem("category") || "";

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
  chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.category === category)));
}

chips.forEach((c) =>
  c.addEventListener("click", () => {
    category = c.dataset.category;
    sessionStorage.setItem("category", category);
    update();
  })
);
input.addEventListener("input", update);
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const first = items.find((it) => !it.li.hidden);
  if (first) location.href = first.li.querySelector("a").href;
});
update();
