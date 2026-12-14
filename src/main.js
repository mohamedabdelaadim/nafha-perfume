import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/work-sans/latin-400.css";
import "@fontsource/work-sans/latin-600.css";
import "@fontsource/el-messiri/arabic-400.css";
import "@fontsource/el-messiri/arabic-600.css";
import "./base.css";
import "./style.css";
import { painter } from "./liquid.js";
import { boot, gsap, ScrollTrigger, reduced, onLang } from "./core.js";

boot();

const root = document.documentElement;

if (!reduced) gsap.to(".intro", { opacity: 0, duration: 0.6, delay: 0.7, onComplete: () => document.querySelector(".intro").remove() });
else document.querySelector(".intro").remove();

const acts = [...document.querySelectorAll(".act")];
const tint = Array(10).fill(0); // liquid: deep, middle and light colour, then strength
let repaint = () => {};
function show(i) {
  const a = acts[i], stops = a.dataset.tint, duration = reduced ? 0 : 0.9;
  gsap.to(root, { "--scent": a.dataset.c, "--liq": a.dataset.liq, duration, overwrite: "auto" });
  // no stops (the hero) means the liquid as filmed
  const to = stops ? [...stops.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16) / 255), 1] : [...tint.slice(0, 9), 0];
  if (!tint[9]) tint.splice(0, 9, ...to.slice(0, 9));
  gsap.to(tint, { endArray: to, duration, overwrite: true, onUpdate: () => repaint() });
}
acts.forEach((a, i) => ScrollTrigger.create({ trigger: a, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && show(i) }));

for (const b of document.querySelectorAll("[data-pick]"))
  b.addEventListener("click", () => (document.querySelector("#scent").value = b.dataset.pick));

// Scroll turns the bottle once and each scent refills it: the poster shows at once, the frames arrive after load, coarse first.
async function turn() {
  const box = document.querySelector(".turn"), canvas = box.querySelector("canvas");
  const small = matchMedia("(max-width:760px)").matches;
  const count = small ? 48 : 96, dir = small ? "m" : "d";
  [canvas.width, canvas.height] = small ? [720, 900] : [1080, 1920];
  const frames = new Array(count);
  let want = 0, shown = -1, paint;
  const draw = () => {
    // nearest frame that has arrived
    let i = -1;
    for (let d = 0; d < count && i < 0; d++) i = frames[(want + d) % count] ? (want + d) % count : frames[(want - d + count) % count] ? (want - d + count) % count : -1;
    if (!paint || i < 0 || i === shown) return;
    shown = i;
    paint(frames[i], i * (96 / count), tint);
    box.classList.add("live");
  };
  repaint = () => { shown = -1; draw(); };
  const at = { p: 0 };
  if (!reduced) gsap.to(at, { p: 1, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: 0.5 }, onUpdate: () => { want = Math.round(at.p * count) % count; draw(); } });
  if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
  paint = await painter(canvas, small);
  canvas.addEventListener("webglcontextlost", () => box.classList.remove("live"));
  // with reduced motion the bottle does not turn, so one frame is enough
  const order = reduced ? [0] : [...new Set([8, 4, 2, 1].flatMap((step) => Array.from({ length: count }, (_, i) => i).filter((i) => i % step === 0)))];
  const load = async (i) => {
    const img = new Image();
    img.src = `/turn/${dir}/${String(i).padStart(3, "0")}.webp`;
    await img.decode().then(() => { frames[i] = img; if (i === want) draw(); }, () => {});
  };
  // four at a time, so a slow connection is not flooded
  await Promise.all(Array.from({ length: 4 }, async () => { while (order.length) await load(order.shift()); }));
  shown = -1;
  draw();
}
turn();
