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
/** Phones and small tablets: no pinned scroll runways; animations play on their own. */
const compact = matchMedia("(max-width: 860px)").matches;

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
  });
}

function heroIntro() {
  const titles = document.querySelectorAll<HTMLElement>(".hero__title");
  if (reduce) return;
  titles.forEach(splitChars);
  const chars = document.querySelectorAll(".hero__title .ch");
  gsap.set(chars, { yPercent: 110, rotateX: -70, transformPerspective: 600 });
  gsap.set(".hero__label", { opacity: 0, y: 10 });
  // Fade up from black with a filter, not opacity: an opacity-0 image isn't a
  // Largest Contentful Paint candidate, which made LCP wait for the intro.
  gsap.set(".hero__img", { scale: 1.12, filter: "grayscale(1) contrast(1.15) brightness(0)" });
  return () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".hero__img", { scale: 1, filter: "grayscale(1) contrast(1.15) brightness(0.62)", duration: 2.2, ease: "power2.out" }, 0);
    tl.to(chars, { yPercent: 0, rotateX: 0, duration: 1.3, stagger: { each: 0.025, from: "start" } }, 0.15);
    tl.to(".hero__label", { opacity: 0.72, y: 0, duration: 1 }, 0.4);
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

/* ------------------------------------------------- project chapters */
/* Each chapter is a tall runway with a sticky stage. A scrubbed timeline maps
   scroll progress through the runway onto the chapter's media animation. */
function initChapters() {
  document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((sec) => {
    const kind = sec.dataset.chapter;
    // On phones the Harbor deck is a native swipe carousel (CSS), no animation needed.
    if (compact && kind === "deck") return;
    const media = sec.querySelector(".chap__media") ?? sec;
    const tl = compact
      ? gsap.timeline({ defaults: { ease: "none" }, paused: true })
      : gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: reduce ? true : 0.6 },
        });
    // a short ramp-in while the stage arrives, so the first frame isn't static
    const intro = compact
      ? gsap.timeline({ paused: true })
      : gsap.timeline({
          scrollTrigger: { trigger: sec, start: "top 85%", end: "top top", scrub: reduce ? true : 0.6 },
        });
    if (compact) {
      // play the whole sequence once, by itself, when the visual scrolls into view
      ScrollTrigger.create({
        trigger: media,
        start: "top 80%",
        once: true,
        onEnter: () => {
          if (reduce) {
            intro.progress(1);
            tl.progress(1);
            return;
          }
          intro.duration(0.6).play();
          gsap.delayedCall(0.3, () => {
            tl.duration(Math.min(2.6, tl.duration()));
            tl.play();
          });
        },
      });
    }

    if (kind === "deck") {
      const shots = [...sec.querySelectorAll<HTMLElement>("[data-shot]")];
      const m = shots.length;
      // final resting pose of each card in the fanned stack
      const pose = (k: number) => ({ x: `${(k - (m - 1) / 2) * 5}%`, y: `${(k - (m - 1) / 2) * 6}%`, rotate: (k - (m - 1) / 2) * 1.6 });
      gsap.set(shots.slice(1), { yPercent: 130, rotate: 9, opacity: 1 });
      intro.fromTo(shots[0], { scale: 0.82, rotate: -5, y: "18%", opacity: 0.4 }, { scale: 1, rotate: 0, y: "0%", opacity: 1, ease: "power2.out" });
      shots.slice(1).forEach((s, idx) => {
        const k = idx + 1;
        const at = idx; // one step per card
        tl.to(s, { yPercent: 0, ...pose(k), duration: 1, ease: "power2.out" }, at);
        // everything already on the table settles back
        shots.slice(0, k).forEach((prev, j) => {
          tl.to(prev, { ...pose(j), scale: 1 - (k - j) * 0.05, filter: `brightness(${1 - (k - j) * 0.18})`, duration: 1, ease: "power2.out" }, at);
        });
      });
      tl.to({}, { duration: 0.35 }); // hold on the full stack
    }

    if (kind === "single") {
      const fig = sec.querySelector<HTMLElement>("[data-reveal]")!;
      const img = sec.querySelector<HTMLElement>("[data-parallax]")!;
      intro.fromTo(
        fig,
        { clipPath: "inset(35% 12% 0% 12% round 10px)", scale: 0.86, rotate: -3 },
        { clipPath: "inset(0% 0% 0% 0% round 10px)", scale: 1, rotate: 0, ease: "power2.out" },
      );
      tl.fromTo(img, { yPercent: 0 }, { yPercent: -15, duration: 1 }, 0);
      // the slow drift only makes sense while scrolling drives it (desktop)
      if (!compact) tl.fromTo(fig, { rotate: 0 }, { rotate: 1.5, scale: 1.03, duration: 1 }, 0);
    }

    if (kind === "fidel") {
      // Mezgeb workbench: scan → extract → validate → export, one stage per stretch of scroll
      const q = <T extends Element = HTMLElement>(sel: string) => [...sec.querySelectorAll<T>(sel)];
      const bench = sec.querySelector("[data-bench]");
      const steps = q("[data-step]");
      const docScan = sec.querySelector("[data-docscan]");
      const boxes = q(".doc__box");
      const rows = q("[data-recrow]");
      const chips = q("[data-chip]");
      const jsonLines = q("[data-jsonline]");
      const flagRow = sec.querySelector(".rec__row.is-flag");
      const setStep = (i: number) =>
        steps.forEach((s, j) => {
          s.classList.toggle("is-on", j === i);
          s.classList.toggle("is-done", j < i);
        });

      gsap.set(rows, { opacity: 0, x: -24 });
      gsap.set(chips, { opacity: 0, scale: 0.6 });
      gsap.set(jsonLines, { opacity: 0, x: -8 });
      intro.fromTo(bench, { y: 80, rotateX: 18, opacity: 0.3, transformPerspective: 1400 }, { y: 0, rotateX: 0, opacity: 1, ease: "power2.out" });

      tl.call(() => setStep(0), [], 0);
      // 1. scan the page; each field gets boxed as the beam passes it
      tl.fromTo(docScan, { yPercent: -100 }, { yPercent: 1250, duration: 1.4, ease: "none" }, 0);
      tl.to(boxes, { opacity: 1, duration: 0.12, stagger: 0.2 }, 0.15);
      // 2. extract: fields land in the record one by one
      tl.call(() => setStep(1), [], 1.25);
      tl.to(rows, { opacity: 1, x: 0, duration: 0.3, stagger: 0.16, ease: "power2.out" }, 1.3);
      // 3. validate: status chips settle, the uncertain one is flagged
      tl.call(() => setStep(2), [], 2.3);
      tl.to(chips, { opacity: 1, scale: 1, duration: 0.18, stagger: 0.1, ease: "back.out(2)" }, 2.35);
      tl.fromTo(flagRow, { backgroundColor: "#1b1a18" }, { backgroundColor: "#2a1712", duration: 0.25 }, 2.95);
      // 4. review & export
      tl.call(() => setStep(3), [], 3.2);
      tl.to(jsonLines, { opacity: 1, x: 0, duration: 0.15, stagger: 0.07 }, 3.25);
      tl.to({}, { duration: 0.4 });
      // tl.call() fires only when crossed forwards; keep the step label right when scrolling back too
      tl.eventCallback("onUpdate", () => {
        const t = tl.time();
        setStep(t < 1.25 ? 0 : t < 2.3 ? 1 : t < 3.2 ? 2 : 3);
      });
    }

    if (kind === "chat") {
      // Scrunchy: question, typing, answer with options; the scan card fills its ratings
      const bubbles = [...sec.querySelectorAll<HTMLElement>("[data-bubble]")];
      const typing = sec.querySelector<HTMLElement>("[data-typing]");
      const opts = sec.querySelectorAll("[data-opt]");
      const card = sec.querySelector("[data-scancard]");
      const fills = sec.querySelectorAll("[data-fill-bar]");
      const beam = sec.querySelector("[data-beam]");
      const phone = sec.querySelector("[data-phone]");
      gsap.set(bubbles.slice(1), { opacity: 0, y: 14 });
      gsap.set(typing, { display: "none" });
      gsap.set(opts, { opacity: 0, y: 8 });
      gsap.set(fills, { scaleX: 0 });
      intro.fromTo(phone, { y: 90, rotate: -4, opacity: 0.4 }, { y: 0, rotate: 0, opacity: 1, ease: "power2.out" }, 0);
      intro.fromTo(card, { x: 80, opacity: 0 }, { x: 0, opacity: 1, ease: "power2.out" }, 0.2);

      tl.to(bubbles[1], { opacity: 1, y: 0, duration: 0.3 }, 0.1); // the question
      tl.set(typing, { display: "flex" }, 0.45);
      tl.set(typing, { display: "none" }, 0.95);
      tl.to(bubbles[2], { opacity: 1, y: 0, duration: 0.3 }, 0.95); // the answer
      tl.to(opts, { opacity: 1, y: 0, duration: 0.2, stagger: 0.12 }, 1.05);
      tl.fromTo(beam, { top: "0%", opacity: 1 }, { top: "100%", duration: 0.8 }, 1.1);
      tl.to(beam, { opacity: 0, duration: 0.1 }, 1.9);
      tl.to(fills, { scaleX: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 1.4);
      if (!compact) tl.fromTo(card, { y: 0 }, { y: -24, duration: 2.2 }, 0);
      tl.to({}, { duration: 0.3 });
    }
  });
}

/* Fixed-size illustrations (workbench, phone) scale to fit their container. */
function fitStages() {
  document.querySelectorAll<HTMLElement>("[data-fit]").forEach((el) => {
    const [w, h] = el.dataset.fit!.split("x").map(Number);
    const apply = () => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fit", String(Math.min(r.width / w, r.height / h, 1.15)));
    };
    apply();
    new ResizeObserver(apply).observe(el);
  });
}

/* ----------------------------------------------------- testimonials */
/* The section is a tall runway with a sticky stage. Scroll progress through it
   moves a "playhead" t from 0 to n-1; each quote's --q = its index minus t, which
   CSS turns into opacity, offset and blur. Both layers get the same values. */
function initTestimonials() {
  const sec = document.querySelector<HTMLElement>("[data-said]");
  if (!sec) return;
  if (compact) return initTestimonialCarousel(sec);
  const quotes = [...document.querySelectorAll<HTMLElement>("[data-quote]")];
  const faces = [...document.querySelectorAll<HTMLElement>("[data-face]")];
  const mainFaces = [...document.querySelectorAll<HTMLButtonElement>(".layer--main [data-face]")];
  const n = mainFaces.length;
  let current = -1;

  const apply = (t: number) => {
    quotes.forEach((q) => q.style.setProperty("--q", (Number(q.dataset.quote) - t).toFixed(3)));
    const idx = Math.round(t);
    if (idx === current) return;
    current = idx;
    quotes.forEach((q) => {
      if (q.closest(".layer--main")) q.toggleAttribute("aria-hidden", Number(q.dataset.quote) !== idx);
    });
    faces.forEach((f) => {
      const on = Number(f.dataset.face) === idx;
      f.classList.toggle("is-active", on);
      if (f.closest(".layer--main")) f.setAttribute("aria-pressed", String(on));
    });
  };

  const st = ScrollTrigger.create({
    trigger: sec,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      // hold each quote for a moment at its stop: ease the playhead toward integers
      const raw = self.progress * (n - 1);
      const base = Math.floor(raw);
      const f = raw - base;
      const eased = f < 0.25 ? 0 : f > 0.75 ? 1 : (f - 0.25) / 0.5;
      apply(Math.min(n - 1, base + eased));
    },
  });
  apply(0);

  const goTo = (i: number) => {
    const y = st.start + ((st.end - st.start) * i) / Math.max(1, n - 1);
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  mainFaces.forEach((f, idx) => {
    f.addEventListener("click", () => goTo(idx));
    f.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const j = Math.min(n - 1, Math.max(0, idx + d));
      mainFaces[j].focus();
      goTo(j);
    });
  });
}

/* Phones: testimonials are a horizontal swipe carousel; faces jump to a quote. */
function initTestimonialCarousel(sec: HTMLElement) {
  const track = sec.querySelector<HTMLElement>("[data-said-stack]")!;
  const quotes = [...track.querySelectorAll<HTMLElement>("[data-quote]")];
  const faces = [...sec.querySelectorAll<HTMLButtonElement>("[data-face]")];
  const setActive = (i: number) => {
    faces.forEach((f, j) => {
      f.classList.toggle("is-active", j === i);
      f.setAttribute("aria-pressed", String(j === i));
    });
    quotes.forEach((q, j) => q.toggleAttribute("aria-hidden", j !== i));
  };
  quotes.forEach((q) => q.style.setProperty("--q", "0"));
  setActive(0);
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(quotes.indexOf(e.target as HTMLElement))),
    { root: track, threshold: 0.6 },
  );
  quotes.forEach((q) => io.observe(q));
  faces.forEach((f, i) =>
    f.addEventListener("click", () => track.scrollTo({ left: quotes[i].offsetLeft - track.offsetLeft, behavior: reduce ? "auto" : "smooth" })),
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
  const p = { v: 0 };
  const draw = () => {
    pct.textContent = `${Math.round(p.v)}%`;
    ring.style.strokeDashoffset = `${100 - p.v}`;
  };
  const imgs = [...document.querySelectorAll<HTMLImageElement>(".layer--main img[loading='eager']")];
  const ready = Promise.race([
    Promise.all([
      document.fonts.ready,
      ...imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => (im.onload = im.onerror = r)))),
    ]),
    new Promise((r) => setTimeout(r, 2500)), // never wait longer than this
  ]);
  // count quickly to 90, finish when assets are ready, then open the page by itself
  const tw = gsap.to(p, { v: 90, duration: 0.7, ease: "power1.out", onUpdate: draw });
  ready.then(() => {
    tw.kill();
    gsap.to(p, {
      v: 100,
      duration: 0.25,
      onUpdate: draw,
      onComplete: () => {
        gsap.to(loader, {
          yPercent: -100,
          duration: 0.9,
          delay: 0.1,
          ease: "expo.inOut",
          onComplete: () => {
            root.classList.remove("is-loading");
            loader.remove();
            ScrollTrigger.refresh();
          },
        });
        gsap.delayedCall(0.45, onEnter);
      },
    });
  });
}

/* -------------------------------------------------------------- boot */
const playHero = heroIntro();
scrollReveals();
initMask();
initPeek();
fitStages();
initChapters();
initTestimonials();
initNav();
runLoader(() => {
  playHero?.();
  syncLayers();
});
addEventListener("load", () => {
  syncLayers();
  ScrollTrigger.refresh();
});
