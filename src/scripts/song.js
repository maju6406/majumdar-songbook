const root = document.documentElement;
const MIN = 0.9, MAX = 2.2, STEP = 0.15;
let size = parseFloat(localStorage.getItem("lyricSize")) || 1.25;

function setSize(next) {
  size = Math.min(MAX, Math.max(MIN, Math.round(next * 100) / 100));
  root.style.setProperty("--lyric-size", size + "rem");
  localStorage.setItem("lyricSize", size);
}
document.getElementById("smaller").addEventListener("click", () => setSize(size - STEP));
document.getElementById("larger").addEventListener("click", () => setSize(size + STEP));

const toast = document.getElementById("toast");
function say(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

document.getElementById("share").addEventListener("click", async () => {
  const data = { title: document.title, url: location.href };
  try {
    if (navigator.share) return await navigator.share(data);
    await navigator.clipboard.writeText(location.href);
    say("Link copied");
  } catch (e) {
    if (e.name !== "AbortError") say("Couldn't share");
  }
});

// Keep the screen on while someone is singing along.
let lock = null;
async function keepAwake() {
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
  try {
    lock = await navigator.wakeLock.request("screen");
  } catch {
    lock = null;
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !lock) keepAwake();
  else if (document.visibilityState === "hidden") lock = null;
});
keepAwake();
