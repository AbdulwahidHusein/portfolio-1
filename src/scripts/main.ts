/**
 * Loader, the cursor mask, layer syncing, text animations, row fills,
 * project peek, nav state and smooth scroll.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
(window as any).__loaderOK = true;

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

const main = document.querySelector<HTMLElement>(".layer--main")!;
const alt = document.querySelector<HTMLElement>("[data-alt]")!;

/* -------------------------------------------- keep both layers aligned */
function syncLayers() {
  const a = main.querySelectorAll<HTMLElement>("[data-sec]");
  const b = alt.querySelectorAll<HTMLElement>("[data-sec]");
  b.forEach((el) => (el.style.height = ""));
  a.forEach((el, i) => {
    if (b[i]) b[i].style.height = `${el.offsetHeight}px`;
  });
}
syncLayers();
new ResizeObserver(() => syncLayers()).observe(main);

/* ------------------------------------------------------- smooth scroll */
let lenis: Lenis | null = null;
if (!reduce && fine) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(2, -10 * t) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href")!;
    const target = id === "#top" ? document.body : document.querySelector<HTMLElement>(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === "#top" ? 0 : target, { offset: 0 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }),
);

/* ---------------------------------------------------------- cursor mask */
function initMask() {
  if (!fine) return;
  root.classList.add("has-mask");
  const pos = { x: -200, y: -200 };
  const cur = { x: -200, y: -200, s: 0 };
  let target = 20;

  let lastClient = { x: -200, y: -200 };
  addEventListener(
    "pointermove",
    (e) => {
      lastClient = { x: e.clientX, y: e.clientY };
      const t = e.target as HTMLElement;
      const overUi = !!t.closest("a, button, input, .row, .hrow, .console, .nav, .rail");
      const overText = !!t.closest("[data-grow]");
      target = overText && !overUi ? Math.min(420, innerWidth * 0.3) : 22;
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => (target = 0));

  gsap.ticker.add(() => {
    const r = alt.getBoundingClientRect();
    pos.x = lastClient.x - r.left;
    pos.y = lastClient.y - r.top;
    const k = reduce ? 1 : 0.22;
    cur.x += (pos.x - cur.x) * k;
    cur.y += (pos.y - cur.y) * k;
    cur.s += (target - cur.s) * (reduce ? 1 : 0.14);
    alt.style.setProperty("--x", `${cur.x.toFixed(1)}px`);
    alt.style.setProperty("--y", `${cur.y.toFixed(1)}px`);
    alt.style.setProperty("--size", `${cur.s.toFixed(1)}px`);
  });
}

/* ------------------------------------------------------- text animation */
function splitChars(el: HTMLElement) {
  el.querySelectorAll<HTMLElement>(".hero__line").forEach((line) => {
    const text = line.textContent || "";
    line.textContent = "";
    for (const ch of text) {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch === " " ? " " : ch;
      s.style.display = "inline-block";
      line.appendChild(s);
    }
    line.style.overflow = "hidden";
    line.style.paddingTop = "0.06em";
  });
}

function heroIntro() {
  const titles = document.querySelectorAll<HTMLElement>(".hero__title");
  if (reduce) return;
  titles.forEach(splitChars);
  const chars = document.querySelectorAll(".hero__title .ch");
  gsap.set(chars, { yPercent: 110, rotateX: -70, transformPerspective: 600 });
  gsap.set(".hero__label", { opacity: 0, y: 10 });
  gsap.set(".hero__img", { scale: 1.12, opacity: 0 });
  return () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".hero__img", { scale: 1, opacity: 1, duration: 2.2, ease: "power2.out" }, 0);
    tl.to(chars, { yPercent: 0, rotateX: 0, duration: 1.3, stagger: { each: 0.025, from: "start" } }, 0.15);
    tl.to(".hero__label", { opacity: 0.55, y: 0, duration: 1 }, 0.4);
  };
}

function scrollReveals() {
  if (reduce) return;
  // motto: chars rise as it enters
  document.querySelectorAll<HTMLElement>(".motto__title").forEach(splitChars);
  ScrollTrigger.batch(".motto__title", {
    start: "top 75%",
    once: true,
    onEnter: (els) =>
      els.forEach((el) =>
        gsap.from(el.querySelectorAll(".ch"), {
          yPercent: 110,
          rotateX: -70,
          transformPerspective: 600,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.025,
        }),
      ),
  });

  // statements: slide up and fade in, both layers together
  document.querySelectorAll<HTMLElement>(".statement").forEach((el) => {
    gsap.from(el, {
      y: 60,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  });

  // big row words fill from dim to sand as they scroll through
  document.querySelectorAll<HTMLElement>(".layer--main [data-fill]").forEach((el) => {
    el.style.backgroundImage = "linear-gradient(90deg, var(--sand) 50%, var(--sand-dim) 50%)";
    el.style.backgroundSize = "200% 100%";
    el.style.backgroundPosition = "100% 0";
    el.style.webkitBackgroundClip = "text";
    el.style.backgroundClip = "text";
    el.style.webkitTextFillColor = "transparent";
    gsap.to(el, {
      backgroundPosition: "0% 0",
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 90%", end: "top 45%", scrub: true },
    });
  });
}

/* ----------------------------------------------------- project peek */
function initPeek() {
  const peek = document.querySelector<HTMLElement>("[data-peek]");
  if (!peek || !fine) return;
  const imgs = [...peek.querySelectorAll<HTMLElement>("[data-peek-img]")];
  const xTo = gsap.quickTo(peek, "x", { duration: 0.6, ease: "power3" });
  const yTo = gsap.quickTo(peek, "y", { duration: 0.6, ease: "power3" });
  document.querySelectorAll<HTMLElement>(".layer--main .row--work").forEach((row) => {
    const i = row.dataset.project;
    row.addEventListener("pointerenter", () => {
      peek.classList.add("is-on");
      imgs.forEach((im) => im.classList.toggle("is-on", im.dataset.peekImg === i));
    });
    row.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
  });
  addEventListener(
    "pointermove",
    (e) => {
      xTo(innerWidth * 0.5 + (e.clientX - innerWidth / 2) * 0.1);
      yTo(e.clientY);
    },
    { passive: true },
  );
}

/* -------------------------------------------------------- nav state */
function initNav() {
  const links = document.querySelectorAll<HTMLAnchorElement>("[data-nav]");
  ["about", "work", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: "top 50%",
      end: id === "contact" ? "bottom bottom" : undefined,
      endTrigger: id === "about" ? "#work" : id === "work" ? "#contact" : undefined,
      onToggle: (s) => s.isActive && links.forEach((l) => l.classList.toggle("is-active", l.dataset.nav === id)),
    });
  });
}

/* ------------------------------------------------------------ loader */
function runLoader(onEnter: () => void) {
  const loader = document.querySelector<HTMLElement>("[data-loader]");
  if (!loader || reduce) {
    root.classList.remove("is-loading");
    onEnter();
    return;
  }
  const ring = loader.querySelector<SVGCircleElement>("[data-loader-ring]")!;
  const pct = loader.querySelector<HTMLElement>("[data-loader-pct]")!;
  const start = loader.querySelector<HTMLButtonElement>("[data-loader-start]")!;
  const p = { v: 0 };
  const imgs = [...document.querySelectorAll<HTMLImageElement>(".layer--main img[loading='eager']")];
  const ready = Promise.all([
    document.fonts.ready,
    ...imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => (im.onload = im.onerror = r)))),
  ]);
  const tw = gsap.to(p, {
    v: 90,
    duration: 1.4,
    ease: "power2.out",
    onUpdate: () => {
      pct.textContent = `${Math.round(p.v)}%`;
      ring.style.strokeDashoffset = `${100 - p.v}`;
    },
  });
  ready.then(() => {
    tw.kill();
    gsap.to(p, {
      v: 100,
      duration: 0.5,
      onUpdate: () => {
        pct.textContent = `${Math.round(p.v)}%`;
        ring.style.strokeDashoffset = `${100 - p.v}`;
      },
      onComplete: () => {
        loader.classList.add("is-ready");
        start.tabIndex = 0;
        start.focus({ preventScroll: true });
      },
    });
  });
  const enter = () => {
    gsap.to(loader, {
      yPercent: -100,
      duration: 1,
      ease: "expo.inOut",
      onComplete: () => {
        root.classList.remove("is-loading");
        loader.remove();
        ScrollTrigger.refresh();
      },
    });
    gsap.delayedCall(0.45, onEnter);
  };
  start.addEventListener("click", enter, { once: true });
}

/* -------------------------------------------------------------- boot */
const playHero = heroIntro();
scrollReveals();
initMask();
initPeek();
initNav();
runLoader(() => {
  playHero?.();
  syncLayers();
});
addEventListener("load", () => {
  syncLayers();
  ScrollTrigger.refresh();
});
