/**
 * Page behaviour: layer switch, lenses, capability activation,
 * one orchestrated hero entrance, smooth scroll.
 * Everything degrades to a readable static page without JS.
 */
import { gsap } from "gsap";
import Lenis from "lenis";

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ------------------------------------------------------------ layer switch */
function setLayer(layer: "surface" | "system") {
  root.dataset.layer = layer;
  try {
    localStorage.setItem("layer", layer);
  } catch {}
  document.querySelectorAll<HTMLButtonElement>("[data-layer-toggle]").forEach((b) => {
    b.setAttribute("aria-pressed", String(layer === "system"));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", layer === "system" ? "#0d2427" : "#e3e5df");
}
const toggle = () => setLayer(root.dataset.layer === "system" ? "surface" : "system");

document.querySelectorAll("[data-layer-toggle]").forEach((b) => b.addEventListener("click", toggle));
setLayer((root.dataset.layer as "surface" | "system") || "surface");
addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "s" || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target as HTMLElement;
  if (t.closest("input, textarea, [contenteditable]")) return;
  toggle();
});

/* ------------------------------------------------------- header backdrop */
const onScroll = () => root.classList.toggle("is-scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ------------------------------------------------------------------ lenses */
type LensState = { el: HTMLElement; r: { v: number }; max: number };

function initLens(el: HTMLElement): LensState {
  const max = Number(el.dataset.lensRadius || 130);
  const st: LensState = { el, r: { v: 0 }, max };
  const apply = () => el.style.setProperty("--lr", `${st.r.v}px`);

  const move = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${e.clientX - b.left}px`);
    el.style.setProperty("--ly", `${e.clientY - b.top}px`);
  };
  const open = (e: PointerEvent) => {
    if (root.dataset.layer === "system") return;
    move(e);
    el.classList.add("is-active");
    gsap.killTweensOf(st.r);
    gsap.to(st.r, { v: e.pointerType === "touch" ? max * 0.75 : max, duration: reduce ? 0 : 0.6, ease: "expo.out", onUpdate: apply });
  };
  const close = () => {
    el.classList.remove("is-active");
    gsap.killTweensOf(st.r);
    gsap.to(st.r, { v: 0, duration: reduce ? 0 : 0.45, ease: "expo.out", onUpdate: apply });
  };

  el.addEventListener("pointerenter", open);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", close);
  el.addEventListener("pointerdown", open);
  el.addEventListener("pointerup", (e) => e.pointerType === "touch" && close());
  el.addEventListener("pointercancel", close);
  return st;
}

const lenses = [...document.querySelectorAll<HTMLElement>("[data-lens]")].map(initLens);

/* --------------------------------------------------- hero: one entrance */
function heroEntrance() {
  const lines = document.querySelectorAll<HTMLElement>("[data-hero-line]");
  const demo = lenses.find((l) => l.el.hasAttribute("data-lens-demo"));
  if (reduce || !lines.length) return;

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(lines, { yPercent: 105, duration: 1.1, stagger: 0.08 });
  tl.from(".hero__intro, .hero__hint", { opacity: 0, y: 16, duration: 0.9, stagger: 0.08 }, "-=0.7");

  // Show the trick once: the lens sweeps the headline, then hands over.
  if (demo && root.dataset.layer !== "system") {
    const el = demo.el;
    const b = () => el.getBoundingClientRect();
    const pos = { x: 0, y: 0 };
    tl.call(() => {
      pos.x = b().width * 0.12;
      pos.y = b().height * 0.38;
      el.style.setProperty("--lx", `${pos.x}px`);
      el.style.setProperty("--ly", `${pos.y}px`);
      el.classList.add("is-active");
    }, [], "-=0.2");
    tl.to(demo.r, { v: demo.max, duration: 0.6, onUpdate: () => el.style.setProperty("--lr", `${demo.r.v}px`) });
    tl.to(pos, {
      x: () => b().width * 0.58,
      y: () => b().height * 0.6,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => {
        el.style.setProperty("--lx", `${pos.x}px`);
        el.style.setProperty("--ly", `${pos.y}px`);
      },
    });
    tl.to(demo.r, {
      v: 0,
      duration: 0.5,
      onUpdate: () => el.style.setProperty("--lr", `${demo.r.v}px`),
      onComplete: () => el.classList.remove("is-active"),
    });
    // Any real pointer interaction cancels the demo.
    el.addEventListener("pointerenter", () => tl.progress() < 1 && tl.progress(1), { once: true });
  }
}
heroEntrance();

/* ------------------------------------------ capabilities: one at a time */
function initCaps() {
  const wrap = document.querySelector<HTMLElement>("[data-caps]");
  if (!wrap) return;
  const items = [...wrap.querySelectorAll<HTMLElement>("[data-cap]")];
  const panels = [...wrap.querySelectorAll<HTMLElement>("[data-panel]")];
  let current = "";
  const activate = (id: string) => {
    if (id === current) return;
    current = id;
    items.forEach((i) => i.classList.toggle("is-on", i.dataset.cap === id));
    panels.forEach((p) => {
      p.classList.remove("is-on");
      if (p.dataset.panel === id) {
        // restart the draw
        void p.offsetWidth;
        p.classList.add("is-on");
      }
    });
  };
  activate(items[0].dataset.cap!);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => e.isIntersecting && activate((e.target as HTMLElement).dataset.cap!));
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  items.forEach((i) => {
    io.observe(i);
    const word = i.querySelector<HTMLElement>(".cap__word")!;
    if (fine) i.addEventListener("pointerenter", () => activate(i.dataset.cap!));
    word.addEventListener("focus", () => activate(i.dataset.cap!));
  });
}
initCaps();

/* ------------------------------------------- experience ruler grows in */
function initRuler() {
  const bars = document.querySelectorAll<HTMLElement>(".ruler__bar");
  if (!bars.length || reduce) return;
  gsap.set(bars, { scaleX: 0 });
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      gsap.to(bars, { scaleX: 1, duration: 1.2, ease: "expo.out", stagger: 0.12 });
      io.disconnect();
    },
    { threshold: 0.4 },
  );
  io.observe(document.querySelector(".ruler")!);
}
initRuler();

/* ----------------------------------------------------------- smooth scroll */
if (!reduce && fine) {
  const lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(2, -10 * t) });
  const raf = (t: number) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")!;
      const target = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement | number, { offset: -16 });
      if (typeof target !== "number") target.setAttribute("tabindex", "-1"), target.focus({ preventScroll: true });
    }),
  );
}
