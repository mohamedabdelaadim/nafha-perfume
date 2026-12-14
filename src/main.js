import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/work-sans/latin-400.css";
import "@fontsource/work-sans/latin-600.css";
import "@fontsource/el-messiri/arabic-400.css";
import "@fontsource/el-messiri/arabic-600.css";
import "./base.css";
import "./style.css";
import { boot, gsap, ScrollTrigger, reduced, onLang } from "./core.js";

boot();

const stage = document.querySelector(".stage");
const root = document.documentElement;
const phone = matchMedia("(max-width:760px)");
// What the bottle and the page are showing right now; gsap tweens it, the scene reads it.
const state = { x: 1, turn: 0 };
let paint = () => {};

if (!reduced) gsap.to(".intro", { opacity: 0, duration: 0.6, delay: 0.7, onComplete: () => document.querySelector(".intro").remove() });
else document.querySelector(".intro").remove();

const acts = [...document.querySelectorAll(".act")];
function show(i) {
  const a = acts[i], liq = a.dataset.liq;
  gsap.to(root, { "--scent": a.dataset.c, "--liq": liq, duration: reduced ? 0 : 0.9, overwrite: "auto" });
  gsap.to(state, { x: +a.dataset.side, turn: i * Math.PI * 2, duration: reduced ? 0 : 1, ease: "power3.inOut", overwrite: true, onUpdate: () => paint(liq), onComplete: () => paint(liq) });
}
acts.forEach((a, i) => ScrollTrigger.create({ trigger: a, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && show(i) }));

for (const b of document.querySelectorAll("[data-pick]"))
  b.addEventListener("click", () => (document.querySelector("#scent").value = b.dataset.pick));

async function bottle() {
  const THREE = await import("three");
  const canvas = stage.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.35, 11);

  // Matcaps: the reflections are painted into a small sphere picture, so there are no lights or environment to compute.
  const matcap = (stops, glints) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d"), base = g.createRadialGradient(100, 90, 4, 128, 128, 150);
    stops.forEach(([at, col]) => base.addColorStop(at, col));
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (const [x, w, alpha] of glints) {
      const band = g.createLinearGradient(x - w, 0, x + w, 0);
      band.addColorStop(0, "rgba(255,255,255,0)"); band.addColorStop(0.5, `rgba(255,255,255,${alpha})`); band.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = band; g.fillRect(x - w, 0, w * 2, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const group = new THREE.Group();
  const glass = new THREE.MeshMatcapMaterial({ matcap: matcap([[0, "#8f8a92"], [0.55, "#5b5560"], [1, "#f4e9ff"]], [[58, 26, 0.9], [206, 14, 0.6]]), transparent: true, opacity: 0.3, depthWrite: false, flatShading: true, side: THREE.DoubleSide });
  const liquid = new THREE.MeshMatcapMaterial({ matcap: matcap([[0, "#ffffff"], [0.55, "#ececec"], [1, "#6e6e6e"]], [[66, 20, 0.55], [190, 40, 0.18]]), flatShading: true });
  const gold = new THREE.MeshMatcapMaterial({ matcap: matcap([[0, "#fff6d8"], [0.35, "#e8c079"], [0.72, "#9a6c2c"], [1, "#e9c88a"]], [[72, 18, 0.7], [178, 10, 0.5]]), flatShading: true });
  const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; group.add(m); return m; };
  add(lathe([[0, -1.7], [1.05, -1.68], [1.2, -1.45], [1.2, 0.75], [1.0, 1.05], [0.36, 1.25], [0.36, 1.45]]), glass).renderOrder = 2;
  add(lathe([[0, -1.55], [0.98, -1.52], [1.08, -1.38], [1.08, 0.55], [0.92, 0.72], [0, 0.72]]), liquid);
  add(new THREE.CylinderGeometry(0.44, 0.44, 0.22, 10), gold, 1.52);
  add(lathe([[0, 1.63], [0.62, 1.66], [0.72, 2.05], [0.62, 2.55], [0, 2.62]]), gold);

  const label = document.createElement("canvas");
  label.width = 512; label.height = 384;
  const tex = new THREE.CanvasTexture(label);
  tex.colorSpace = THREE.SRGBColorSpace;
  const drawLabel = () => {
    const c = label.getContext("2d");
    c.fillStyle = "#f4e9d8"; c.fillRect(0, 0, 512, 384);
    c.strokeStyle = "#a9813f"; c.lineWidth = 6; c.strokeRect(18, 18, 476, 348);
    c.fillStyle = "#2a1426"; c.textAlign = "center";
    c.font = "600 150px 'El Messiri', serif"; c.fillText("نفحة", 256, 200);
    c.font = "54px 'DM Serif Display', serif"; c.fillText("N A F H A", 256, 306);
    tex.needsUpdate = true;
  };
  await document.fonts.load("600 150px 'El Messiri'", "نفحة");
  drawLabel();
  add(new THREE.CylinderGeometry(1.215, 1.215, 1.15, 24, 1, true, -0.62, 1.24), new THREE.MeshBasicMaterial({ map: tex, color: 0xeadfce }), -0.35);
  scene.add(group);

  const size = () => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    paint();
  };
  let colour = acts[0].dataset.liq, sway = 0, since = 0;
  const liqTarget = new THREE.Color(colour);
  liquid.color.set(colour);
  paint = (next) => {
    if (next && next !== colour) { liqTarget.set((colour = next)); since = gsap.ticker.time; }
    liquid.color.lerp(liqTarget, reduced ? 1 : 0.12);
    // Bottle sits opposite the text: to the end side on wide screens, centred and raised on phones.
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    const half = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    group.position.x = phone.matches ? 0 : state.x * dir * half * camera.aspect * 0.46;
    group.position.y = phone.matches ? 1.65 : -0.2;
    group.scale.setScalar(phone.matches ? 0.44 : 1);
    group.rotation.y = state.turn + sway;
    renderer.render(scene, camera);
  };
  await renderer.compileAsync(scene, camera); // shaders compile off the main thread where the browser can
  addEventListener("resize", size);
  onLang(() => paint());
  size();
  stage.classList.add("live");

  // The bottle sways only once the visitor moves, then settles again, on desktop and while on screen.
  if (!reduced && !phone.matches) {
    let seen = true;
    new IntersectionObserver((e) => (seen = e[0].isIntersecting)).observe(document.querySelector(".story"));
    since = -5;
    addEventListener("pointermove", () => { if (gsap.ticker.time - since > 5) since = gsap.ticker.time; }, { passive: true });
    gsap.ticker.add((t) => {
      const k = Math.max(0, 1 - (t - since) / 5);
      if (seen && !document.hidden && (k || sway)) { sway = Math.sin((t - since) * 1.3) * 0.36 * k; paint(); }
    });
  }
}
bottle().catch((e) => { console.warn("3D bottle unavailable:", e.message); stage.classList.remove("live"); }); // the flat SVG bottle stays
