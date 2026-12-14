import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/work-sans/latin-400.css";
import "@fontsource/work-sans/latin-600.css";
import "@fontsource/el-messiri/arabic-400.css";
import "@fontsource/el-messiri/arabic-600.css";
import "./base.css";
import "./style.css";
import { boot, gsap, ScrollTrigger, reduced, onLang } from "./core.js";

boot();

const root = document.documentElement;

if (!reduced) gsap.to(".intro", { opacity: 0, duration: 0.6, delay: 0.7, onComplete: () => document.querySelector(".intro").remove() });
else document.querySelector(".intro").remove();

const acts = [...document.querySelectorAll(".act")];
function show(i) {
  const a = acts[i], liq = a.dataset.liq;
  gsap.to(root, { "--scent": a.dataset.c, "--liq": liq, duration: reduced ? 0 : 0.9, overwrite: "auto" });
}
acts.forEach((a, i) => ScrollTrigger.create({ trigger: a, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && show(i) }));

for (const b of document.querySelectorAll("[data-pick]"))
  b.addEventListener("click", () => (document.querySelector("#scent").value = b.dataset.pick));

// Scroll turns the bottle once: the poster shows at once, the frames arrive after load, coarse first.
async function turn() {
  const box = document.querySelector(".turn"), canvas = box.querySelector("canvas"), ctx = canvas.getContext("2d");
  const small = matchMedia("(max-width:760px)").matches;
  const count = small ? 48 : 96, dir = small ? "m" : "d";
  [canvas.width, canvas.height] = small ? [720, 900] : [1080, 1920];
  const frames = new Array(count);
  let want = 0, shown = -1;
  const draw = () => {
    // nearest frame that has arrived
    let i = -1;
    for (let d = 0; d < count && i < 0; d++) i = frames[(want + d) % count] ? (want + d) % count : frames[(want - d + count) % count] ? (want - d + count) % count : -1;
    if (i < 0 || i === shown) return;
    shown = i;
    ctx.drawImage(frames[i], 0, 0);
    box.classList.add("live");
  };
  const at = { p: 0 };
  gsap.to(at, { p: 1, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: 0.5 }, onUpdate: () => { want = Math.round(at.p * count) % count; draw(); } });
  if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
  const order = [...new Set([8, 4, 2, 1].flatMap((step) => Array.from({ length: count }, (_, i) => i).filter((i) => i % step === 0)))];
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
if (!reduced) turn();
