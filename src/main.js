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
