/**
 * Blog behaviour. Small and dependency-free: the pages are fully readable
 * without it; this adds filtering, the reading progress bar, the active
 * table-of-contents entry, heading anchors and copy buttons.
 */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/* ------------------------------------------------- search palette (⌘K) */
type Entry = { url: string; title: string; description: string; tags: string[]; date: string; minutes: number };

function initPalette() {
  const root = document.querySelector<HTMLElement>("[data-palette]");
  const raw = document.getElementById("palette-data");
  if (!root || !raw) return;
  const posts: Entry[] = JSON.parse(raw.textContent || "[]");
  const input = root.querySelector<HTMLInputElement>("[data-palette-input]")!;
  const list = root.querySelector<HTMLUListElement>("[data-palette-results]")!;
  const count = root.querySelector<HTMLElement>("[data-palette-count]")!;
  let results: Entry[] = posts;
  let active = 0;
  let lastFocus: HTMLElement | null = null;

  document.querySelectorAll("[data-mod]").forEach((k) => (k.textContent = isMac ? "⌘K" : "Ctrl K"));

  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const mark = (t: string, q: string) => {
    if (!q) return esc(t);
    const i = t.toLowerCase().indexOf(q);
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length));
  };
  const score = (p: Entry, q: string) => {
    if (!q) return 1;
    const t = p.title.toLowerCase();
    if (t.startsWith(q)) return 4;
    if (t.includes(q)) return 3;
    if (p.tags.some((x) => x.toLowerCase().includes(q))) return 2;
    if (p.description.toLowerCase().includes(q)) return 1;
    return 0;
  };
  const render = () => {
    const q = input.value.trim().toLowerCase();
    results = posts
      .map((p) => ({ p, s: score(p, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
    active = Math.min(active, Math.max(0, results.length - 1));
    list.innerHTML = results.length
      ? results
          .map(
            (p, i) =>
              `<li role="presentation"><a role="option" id="pal-${i}" href="${p.url}" aria-selected="${i === active}"><span class="r__title">${mark(p.title, q)}</span><span class="r__meta">${esc(p.tags.join(" / "))} · ${esc(p.date)} · ${p.minutes} min read</span></a></li>`,
          )
          .join("")
      : `<li class="r__empty">No posts match “${esc(input.value.trim())}”.</li>`;
    input.setAttribute("aria-activedescendant", results.length ? `pal-${active}` : "");
    count.textContent = `${results.length} ${results.length === 1 ? "post" : "posts"}`;
  };
  const move = (d: number) => {
    if (!results.length) return;
    active = (active + d + results.length) % results.length;
    list.querySelectorAll("a").forEach((a, i) => a.setAttribute("aria-selected", String(i === active)));
    list.querySelector<HTMLElement>(`#pal-${active}`)?.scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", `pal-${active}`);
  };
  const open = () => {
    lastFocus = document.activeElement as HTMLElement;
    root.hidden = false;
    input.value = "";
    active = 0;
    render();
    requestAnimationFrame(() => input.focus());
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => {
    root.hidden = true;
    document.documentElement.style.overflow = "";
    lastFocus?.focus?.();
  };

  input.addEventListener("input", () => {
    active = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") (e.preventDefault(), move(1));
    else if (e.key === "ArrowUp") (e.preventDefault(), move(-1));
    else if (e.key === "Enter" && results[active]) location.href = results[active].url;
    else if (e.key === "Escape") close();
  });
  root.querySelectorAll("[data-palette-close]").forEach((el) => el.addEventListener("click", close));
  document.querySelectorAll("[data-palette-open]").forEach((b) => b.addEventListener("click", open));
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      root.hidden ? open() : close();
    }
  });
}

/* ---------------------------------------------------------- blog index */
export function initBlogIndex() {
  initPalette();
  initPill();
  initTilt();
  initPeek();
  initFilters();
}

/** The active chip's background is one pill that slides between chips. */
function initPill() {
  const wrap = document.querySelector<HTMLElement>("[data-chips]");
  const pill = wrap?.querySelector<HTMLElement>("[data-pill]");
  if (!wrap || !pill) return;
  const place = () => {
    const on = wrap.querySelector<HTMLElement>(".chip.is-on");
    if (!on) return;
    pill.style.width = `${on.offsetWidth}px`;
    pill.style.height = `${on.offsetHeight}px`;
    pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    pill.style.opacity = "1";
  };
  place();
  wrap.dataset.ready = "";
  wrap.addEventListener("click", () => requestAnimationFrame(place));
  new ResizeObserver(place).observe(wrap);
}

/** The featured card tilts toward the cursor and a light follows it. */
function initTilt() {
  const card = document.querySelector<HTMLElement>("[data-tilt]");
  if (!card || !fine || reduce) return;
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
    card.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
    card.style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
  card.style.transition = "transform 0.6s cubic-bezier(.165,.84,.44,1), border-color .4s";
}

/** Hovering a post in the list shows its cover beside the cursor. */
function initPeek() {
  const peek = document.querySelector<HTMLElement>("[data-peek]");
  if (!peek || !fine) return;
  const items = [...peek.querySelectorAll<HTMLElement>("[data-peek-item]")];
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    raf = 0;
  const loop = () => {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    peek.style.transform = `translate(${x + 28}px, ${y - 90}px)`;
    raf = requestAnimationFrame(loop);
  };
  document.querySelectorAll<HTMLElement>("[data-preview]").forEach((row) => {
    row.addEventListener("pointerenter", (e) => {
      tx = x = e.clientX;
      ty = y = e.clientY;
      items.forEach((i) => i.classList.toggle("is-on", i.dataset.peekItem === row.dataset.preview));
      peek.classList.add("is-on");
      cancelAnimationFrame(raf);
      loop();
    });
    row.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });
    row.addEventListener("pointerleave", () => {
      peek.classList.remove("is-on");
      setTimeout(() => cancelAnimationFrame(raf), 300);
    });
  });
}

function initFilters() {
  // frosted background only while the filter bar is stuck to the top
  const bar = document.querySelector<HTMLElement>(".bi__controls");
  if (bar) {
    const probe = document.createElement("div");
    bar.before(probe);
    let stuck = false;
    new IntersectionObserver(([e]) => {
      stuck = !e.isIntersecting;
      bar.classList.toggle("is-stuck", stuck);
      if (!stuck) bar.classList.remove("is-hidden");
    }).observe(probe);

    // Out of the way while scrolling down, back on the first scroll up.
    // Stays put while it has keyboard focus (typing a search, tabbing chips).
    let lastY = scrollY;
    let ticking = false;
    const onScroll = () => {
      const y = scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 6) {
        const hide = stuck && dy > 0 && !bar.contains(document.activeElement);
        bar.classList.toggle("is-hidden", hide);
        lastY = y;
      }
      ticking = false;
    };
    addEventListener(
      "scroll",
      () => {
        if (!ticking) requestAnimationFrame(onScroll);
        ticking = true;
      },
      { passive: true },
    );
    bar.addEventListener("focusin", () => bar.classList.remove("is-hidden"));

    // fade the right edge only while more chips are off to the side
    const row = bar.querySelector<HTMLElement>("[data-chips]");
    if (row) {
      const edge = () => row.toggleAttribute("data-more", row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
      row.addEventListener("scroll", edge, { passive: true });
      new ResizeObserver(edge).observe(row);
    }
  }
  const items = [...document.querySelectorAll<HTMLElement>("[data-post]")];
  const chips = [...document.querySelectorAll<HTMLButtonElement>("[data-filter]")];
  const search = document.querySelector<HTMLInputElement>("[data-search]");
  const none = document.querySelector<HTMLElement>("[data-none]");
  if (!items.length) return;
  let tag = "all";

  const apply = () => {
    const q = (search?.value ?? "").trim().toLowerCase();
    let shown = 0;
    items.forEach((el) => {
      const okTag = tag === "all" || (el.dataset.tags ?? "").split(" ").includes(tag);
      const okText = !q || (el.dataset.text ?? "").includes(q);
      el.hidden = !(okTag && okText);
      if (!el.hidden) shown++;
    });
    if (none) {
      none.hidden = shown > 0;
      const label = chips.find((c) => c.dataset.filter === tag)?.textContent?.trim();
      const text = none.querySelector("[data-none-text]");
      if (text)
        text.textContent = q
          ? `No posts match “${search!.value.trim()}”${tag !== "all" ? ` in ${label}` : ""}.`
          : `No posts in ${label} yet.`;
    }
  };

  chips.forEach((c) =>
    c.addEventListener("click", () => {
      tag = c.dataset.filter!;
      chips.forEach((x) => {
        x.classList.toggle("is-on", x === c);
        x.setAttribute("aria-pressed", String(x === c));
      });
      // bring a half-hidden chip fully into the row
      const row = c.parentElement!;
      const l = c.offsetLeft - 24;
      const r = c.offsetLeft + c.offsetWidth + 24 - row.clientWidth;
      if (row.scrollLeft > l) row.scrollTo({ left: l, behavior: "smooth" });
      else if (row.scrollLeft < r) row.scrollTo({ left: r, behavior: "smooth" });
      apply();
    }),
  );
  search?.addEventListener("input", apply);
  document.querySelector("[data-clear]")?.addEventListener("click", () => {
    if (search) search.value = "";
    chips[0]?.click();
  });
  // "/" focuses search, like most docs sites
  addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, [contenteditable]")) return;
    e.preventDefault();
    search?.focus();
  });
}

/* ----------------------------------------------------------- post page */
export function initPost() {
  initPalette();
  const prose = document.querySelector<HTMLElement>("[data-prose]");
  if (!prose) return;
  const minutes = Number(prose.dataset.minutes || 1);
  const ring = document.querySelector<SVGCircleElement>("[data-ring]");
  const left = document.querySelector<HTMLElement>("[data-left]");

  // Reading progress: how far through the article itself
  const bar = document.querySelector<HTMLElement>("[data-progress]");
  if (bar) {
    let ticking = false;
    const update = () => {
      const r = prose.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      bar.style.transform = `scaleX(${p})`;
      if (ring) ring.style.strokeDashoffset = String(100 - p * 100);
      if (left) {
        const m = Math.ceil(minutes * (1 - p));
        left.textContent = p >= 0.98 ? "Done" : `${Math.max(1, m)} min`;
        left.closest(".readring")?.classList.toggle("is-done", p >= 0.98);
      }
      ticking = false;
    };
    addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    update();
  }

  // Heading anchors (#) for sharing a section
  prose.querySelectorAll<HTMLElement>("h2[id], h3[id]").forEach((h) => {
    const a = document.createElement("a");
    a.className = "anchor";
    a.href = `#${h.id}`;
    a.setAttribute("aria-label", `Link to section: ${h.textContent}`);
    a.textContent = "#";
    h.prepend(a);
  });

  // Active entry in the table of contents
  const links = new Map<string, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>("[data-toc]").forEach((a) => links.set(a.dataset.toc!, a));
  if (links.size) {
    const heads = [...prose.querySelectorAll<HTMLElement>("h2[id], h3[id]")].filter((h) => links.has(h.id));
    const setActive = () => {
      let current = heads[0]?.id;
      for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * 0.3) current = h.id;
      links.forEach((a, id) => a.classList.toggle("is-active", id === current));
    };
    addEventListener("scroll", setActive, { passive: true });
    setActive();
  }

  // Code blocks: language label + copy button
  prose.querySelectorAll<HTMLPreElement>("pre").forEach((pre) => {
    const wrap = document.createElement("div");
    wrap.className = "code";
    const bar = document.createElement("div");
    bar.className = "code__bar";
    const lang = document.createElement("span");
    lang.textContent = pre.dataset.language && pre.dataset.language !== "plaintext" ? pre.dataset.language : "code";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code__copy";
    btn.textContent = "Copy";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Press Ctrl+C";
      }
      setTimeout(() => (btn.textContent = "Copy"), 1800);
    });
    bar.append(lang, btn);
    pre.replaceWith(wrap);
    wrap.append(bar, pre);
  });

  // Share: copy link
  document.querySelectorAll<HTMLButtonElement>("[data-copy-link]").forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copyLink!);
        b.classList.add("is-copied");
        setTimeout(() => b.classList.remove("is-copied"), 1800);
      } catch {
        /* clipboard unavailable: the URL is in the address bar */
      }
    }),
  );

  // Highlight text to share it as a quote
  const pop = document.querySelector<HTMLElement>("[data-quote-share]");
  if (pop) {
    const xLink = pop.querySelector<HTMLAnchorElement>("[data-quote-x]")!;
    const copy = pop.querySelector<HTMLButtonElement>("[data-quote-copy]")!;
    let text = "";
    const hide = () => (pop.hidden = true);
    document.addEventListener("selectionchange", () => {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return hide();
      const range = sel.getRangeAt(0);
      if (!prose.contains(range.commonAncestorContainer)) return hide();
      text = sel.toString().trim().replace(/\s+/g, " ");
      if (text.length < 12 || text.length > 280) return hide();
      const r = range.getBoundingClientRect();
      pop.style.left = `${r.left + r.width / 2 + scrollX}px`;
      pop.style.top = `${r.top + scrollY}px`;
      xLink.href = `https://x.com/intent/post?text=${encodeURIComponent(`“${text}”`)}&url=${encodeURIComponent(location.href.split("#")[0])}`;
      copy.textContent = "Copy";
      pop.hidden = false;
    });
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(`“${text}” ${location.href.split("#")[0]}`);
        copy.textContent = "Copied";
      } catch {
        copy.textContent = "Press Ctrl+C";
      }
    });
    addEventListener("scroll", () => !pop.hidden && getSelection()?.isCollapsed && hide(), { passive: true });
  }

  // A link to a collapsed <details> (e.g. the prompt appendix) opens it first
  const openTarget = (id: string) => {
    const el = document.getElementById(id);
    if (el instanceof HTMLDetailsElement) el.open = true;
    return el;
  };
  if (location.hash) openTarget(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();

  // In-page jumps from the table of contents and the heatmap
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const el = openTarget(a.getAttribute("href")!.slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", a.getAttribute("href"));
    }),
  );
}
