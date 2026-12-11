const ITEMS = [
  { emoji: "🎁", points: 1, weight: 70 },
  { emoji: "⭐", points: 3, weight: 8 },
  { emoji: "🪨", points: 0, weight: 22 },
];
const SIZE = 34;
const still = matchMedia("(prefers-reduced-motion: reduce)");

let root;

export function openSleigh(returnFocus) {
  if (root) return;
  root = document.createElement("div");
  root.className = "sleigh";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Sleigh Catch");
  root.innerHTML = `
    <div class="sleigh-bar">
      <span class="sleigh-score" aria-live="polite">0</span>
      <span class="sleigh-lives" aria-label="Lives"></span>
      <button class="icon-btn sleigh-close" type="button" aria-label="Close game">✕</button>
    </div>
    <canvas></canvas>
    <div class="sleigh-card"></div>`;
  document.body.append(root);
  document.body.style.overflow = "hidden";

  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = root.querySelector(".sleigh-score");
  const livesEl = root.querySelector(".sleigh-lives");
  const card = root.querySelector(".sleigh-card");
  let w, h, frame, last, state, sled, items, pops, score, lives, spawnIn, shake;

  function resize() {
    const dpr = devicePixelRatio || 1;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sled) sled.x = Math.min(sled.x, w);
  }

  function showCard(html) {
    card.innerHTML = html;
    card.hidden = false;
    card.querySelector("button")?.focus();
  }

  function intro() {
    state = "intro";
    showCard(`<p class="sleigh-art" aria-hidden="true">🛷</p>
      <h2>Sleigh Catch</h2>
      <p>Catch the gifts, dodge the coal.<br>Drag to steer.</p>
      <p class="sleigh-legend">🎁 +1 &nbsp; ⭐ +3 &nbsp; 🪨 ouch</p>
      <button class="sleigh-go" type="button" data-act="play">Play</button>`);
  }

  function play() {
    state = "play";
    card.hidden = true;
    sled = { x: w / 2, target: w / 2 };
    items = [];
    pops = [];
    score = 0;
    lives = 3;
    spawnIn = 0;
    shake = 0;
    hud();
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  function over() {
    state = "over";
    const best = Number(localStorage.getItem("sleigh-best")) || 0;
    const isBest = score > best;
    if (isBest) localStorage.setItem("sleigh-best", String(score));
    showCard(`<p class="sleigh-art" aria-hidden="true">${isBest ? "🎉" : "🎄"}</p>
      <h2>${isBest ? "New best!" : "Santa’s out of sleigh room"}</h2>
      <p class="sleigh-final">${score} ${score === 1 ? "point" : "points"}</p>
      <p>Best: ${Math.max(score, best)}</p>
      <button class="sleigh-go" type="button" data-act="play">Play again</button>
      <button class="sleigh-back" type="button" data-act="close">Back to songs</button>`);
  }

  function hud() {
    scoreEl.textContent = String(score);
    livesEl.textContent = "❤️".repeat(lives) + "🤍".repeat(3 - lives);
  }

  function spawn() {
    let r = Math.random() * 100;
    const kind = ITEMS.find((it) => (r -= it.weight) < 0) || ITEMS[0];
    items.push({ ...kind, x: SIZE / 2 + Math.random() * (w - SIZE), y: -SIZE, spin: Math.random() * 2 - 1 });
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const speed = 160 + score * 6;

    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawn();
      spawnIn = Math.max(0.35, 1.1 - score * 0.02);
    }
    sled.x += (sled.target - sled.x) * Math.min(1, dt * 14);

    const sledY = h - 44;
    for (const it of items) {
      it.y += speed * dt;
      if (!it.done && Math.abs(it.y - sledY) < SIZE * 0.8 && Math.abs(it.x - sled.x) < SIZE * 1.1) {
        it.done = true;
        if (it.points) {
          score += it.points;
          pops.push({ x: it.x, y: it.y, text: `+${it.points}`, life: 1 });
        } else {
          lives--;
          shake = still.matches ? 0 : 0.3;
          navigator.vibrate?.(60);
        }
        hud();
      }
    }
    items = items.filter((it) => !it.done && it.y < h + SIZE);
    for (const p of pops) {
      p.y -= 50 * dt;
      p.life -= dt * 1.5;
    }
    pops = pops.filter((p) => p.life > 0);
    shake = Math.max(0, shake - dt);

    draw(sledY);
    if (lives <= 0) return over();
    frame = requestAnimationFrame(tick);
  }

  function draw(sledY) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    if (shake) ctx.translate((Math.random() - 0.5) * 12, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${SIZE}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    for (const it of items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(Math.sin(it.y / 40) * 0.25 * it.spin);
      ctx.fillText(it.emoji, 0, 0);
      ctx.restore();
    }
    ctx.font = `${SIZE + 14}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.fillText("🛷", sled.x, sledY);
    ctx.font = `700 20px system-ui, sans-serif`;
    ctx.fillStyle = getComputedStyle(root).getPropertyValue("--gold");
    for (const p of pops) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }

  function steer(e) {
    if (state === "play")
      sled.target = Math.max(SIZE / 2, Math.min(w - SIZE / 2, e.clientX - canvas.getBoundingClientRect().left));
  }

  function onKey(e) {
    if (e.key === "Escape") return close();
    if (state !== "play") return;
    const step = w / 8;
    if (e.key === "ArrowLeft" || e.key === "a") sled.target = Math.max(SIZE / 2, sled.target - step);
    if (e.key === "ArrowRight" || e.key === "d") sled.target = Math.min(w - SIZE / 2, sled.target + step);
  }

  function onVisibility() {
    if (state !== "play") return;
    if (document.hidden) cancelAnimationFrame(frame);
    else {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function close() {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
    document.body.style.overflow = "";
    root.remove();
    root = null;
    returnFocus?.focus();
  }

  canvas.addEventListener("pointerdown", steer);
  canvas.addEventListener("pointermove", steer);
  root.querySelector(".sleigh-close").addEventListener("click", close);
  card.addEventListener("click", (e) => {
    const act = e.target.closest("button")?.dataset.act;
    if (act === "play") play();
    if (act === "close") close();
  });
  addEventListener("resize", resize);
  addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  intro();
}
