/**
 * The contact agent.
 *
 * Default mode is fully local: it answers only from the site's own content
 * (serialised into #agent-knowledge) and hands off by composing an email.
 * If PUBLIC_AGENT_ENDPOINT is set, questions go to that endpoint first
 * (POST {endpoint}/chat  { messages } -> { reply }) and fall back to the
 * local answers if it is unreachable. See README for a LiveKit setup.
 */

type K = {
  name: string;
  first: string;
  email: string;
  github: string;
  linkedin: string;
  location: string;
  endpoint: string | null;
  capabilities: { word: string; line: string }[];
  projects: { name: string; problem: string; contribution: string | null; stack: string[]; link: string | null }[];
  roles: { company: string; title: string; dates: string; summary: string }[];
  about: string[];
  testimonials?: { pull: string; quote: string; name: string; role: string; company: string }[];
};

type Msg = { role: "user" | "assistant"; content: string };
type Flow = null | { step: "name" | "email" | "reason" | "done"; name?: string; email?: string; reason?: string };

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s]/g, " ");

const has = (q: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}`).test(q));

export function initAgent() {
  const root = document.querySelector<HTMLElement>("[data-agent]");
  const raw = document.getElementById("agent-knowledge");
  if (!root || !raw) return;
  const k: K = JSON.parse(raw.textContent || "{}");

  const log = root.querySelector<HTMLOListElement>("[data-log]")!;
  const form = root.querySelector<HTMLFormElement>("[data-form]")!;
  const input = form.querySelector("input")!;
  const chips = root.querySelector<HTMLElement>("[data-chips]")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const history: Msg[] = [];
  let flow: Flow = null;
  let busy = false;
  let offeredIntro = false;

  const scrollDown = () => (log.scrollTop = log.scrollHeight);

  function add(role: "you" | "agent", text: string, html = false) {
    const li = document.createElement("li");
    li.className = `msg msg--${role}`;
    if (html) li.innerHTML = text;
    else li.textContent = text;
    log.appendChild(li);
    scrollDown();
    return li;
  }

  /** Types the reply out quickly; instant under reduced motion. */
  async function say(text: string, html = false) {
    if (reduce || html) {
      add("agent", text, html);
      return;
    }
    const li = add("agent", "");
    li.classList.add("msg--typing");
    const step = Math.max(1, Math.round(text.length / 60));
    for (let i = 0; i <= text.length; i += step) {
      li.textContent = text.slice(0, i);
      scrollDown();
      await new Promise((r) => setTimeout(r, 14));
    }
    li.textContent = text;
    li.classList.remove("msg--typing");
  }

  const esc = (s: string) =>
    s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

  // ---------------------------------------------------------------- local brain
  function answer(qRaw: string): string | "INTRO" {
    const q = norm(qRaw);

    if (has(q, ["intro", "introduc", "hire", "hiring", "contact", "reach", "email", "talk to", "meet", "connect", "job", "role for", "opportunit", "collaborat", "freelanc"]))
      return "INTRO";

    if (k.testimonials?.length && has(q, ["testimonial", "review", "recommend", "reference", "feedback", "clients say", "people say", "worked with him"]))
      return k.testimonials.map((t) => `“${t.pull}” (${t.name}, ${t.role}, ${t.company})`).join("\n\n");

    const proj = k.projects.find((p) => {
      const n = norm(p.name).trim();
      const first = n.split(" ")[0];
      const aliases = [n, n.replace(/\s+/g, "")];
      if (!["work", "intel"].includes(first)) aliases.push(first);
      return aliases.some((a) => q.includes(a));
    });
    if (proj) {
      let s = `${proj.name}: ${proj.problem}`;
      if (proj.contribution) s += `\n\nHis part: ${proj.contribution}`;
      if (proj.stack.length) s += `\n\nBuilt with ${proj.stack.join(", ")}.`;
      if (proj.link) s += `\n\nLive at ${proj.link.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
      if (!proj.contribution) s += `\n\nFor the details of what he owned on it, ask him directly; I can set up an intro.`;
      return s;
    }

    const role = k.roles.find((r) => q.includes(norm(r.company).trim()));
    if (role) return `${role.company}${role.dates ? ` (${role.dates})` : ""}, ${role.title.toLowerCase()}. ${role.summary}`;

    if (has(q, ["project", "work on", "portfolio", "built", "shipped", "products"]))
      return `The main ones: ${k.projects.map((p) => p.name).join(", ")}. Ask about any of them by name.`;

    if (has(q, ["backend", "api", "go", "golang", "database", "postgres", "mongo", "scal", "infra", "queue"]))
      return `Backend is where he started. At Eskalate he built the backend of a high-volume restaurant ERP in Go, with 50+ REST endpoints, and led backend integration for a team of six. Since then: Python services for AI products, on Postgres or MongoDB, deployed on AWS with Docker.`;

    if (has(q, ["agent", "llm", "rag", "ai", "genai", "generative", "model", "automation", "openai"]))
      return `Most of his recent work is AI products: the core AI engine and RAG pipelines at Amplitude Ventures, autonomous agents for enterprise data work at AIHLPR, and Work Lens, an AI workspace that acts across GitHub, Google and Slack.`;

    if (has(q, ["stack", "language", "tech", "tools", "framework", "react", "next", "python", "typescript", "skill"]))
      return `Go, Python and TypeScript. React and Next.js on the front, Go or Python services behind, Postgres or MongoDB for data, AWS and Docker to run it.`;

    if (has(q, ["experience", "worked", "career", "companies", "background", "resume", "cv", "years"]))
      return k.roles
        .map((r) => `${r.company}${r.dates ? `, ${r.dates}` : ""}: ${r.title.toLowerCase()}.`)
        .join("\n");

    if (has(q, ["educat", "study", "studied", "university", "degree", "a2sv", "school", "leetcode", "codeforces", "competitive", "algorithm"]))
      return `He studied software engineering at Adama Science and Technology University and trained at A2SV (Africa to Silicon Valley), where he solved more than a thousand algorithm problems.`;

    if (has(q, ["where", "location", "based", "live", "country", "timezone", "remote"]))
      return `He's based in ${k.location} (UTC+3). For remote or relocation questions, best to ask him; want an introduction?`;

    if (/\b(what (does|do|can) (he|you) (do|build|make)|what does he build|who is (he|abdulwahid)|about him|overview|summary)\b/.test(q) || /^build/.test(q.trim()))
      return k.capabilities.map((c) => `${c.word}: ${c.line}`).join("\n\n");

    if (has(q, ["hi", "hello", "hey", "salam", "selam"])) return `Hello. Ask me about his projects, his experience, or how to reach him.`;

    if (has(q, ["rate", "salary", "price", "cost", "available", "availability", "start"]))
      return `That's one for him, not me. I can pass your question along; want an introduction?`;

    return "UNKNOWN";
  }

  // ----------------------------------------------------------- remote (optional)
  async function remote(): Promise<string | null> {
    if (!k.endpoint) return null;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(`${k.endpoint.replace(/\/$/, "")}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data.reply === "string" ? data.reply : null;
    } catch {
      return null;
    }
  }

  // ------------------------------------------------------------- intro flow
  async function introStep(text: string) {
    if (!flow) return;
    if (flow.step === "name") {
      flow.name = text.trim().slice(0, 80);
      flow.step = "email";
      await say(`Thanks, ${flow.name}. What's the best email to reach you?`);
      input.type = "email";
      input.placeholder = "you@company.com";
      return;
    }
    if (flow.step === "email") {
      const e = text.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
        await say(`That doesn't look like an email address. Try again, something like name@company.com.`);
        return;
      }
      flow.email = e;
      flow.step = "reason";
      input.type = "text";
      input.placeholder = "A sentence or two is plenty";
      await say(`Got it. In a sentence or two, what would you like to talk to ${k.first} about?`);
      return;
    }
    if (flow.step === "reason") {
      flow.reason = text.trim().slice(0, 1200);
      flow.step = "done";
      input.placeholder = "Ask about his work…";
      const asked = history
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .slice(0, -3)
        .filter((q) => q.length > 12);
      const body =
        `Hi ${k.first},\n\n${flow.reason}\n\n${flow.name}\n${flow.email}` +
        (asked.length ? `\n\n(Questions I asked your site's agent: ${asked.join(" / ")})` : "");
      const href = `mailto:${k.email}?subject=${encodeURIComponent(`Introduction from ${flow.name}`)}&body=${encodeURIComponent(body)}`;
      await say(
        `Here's your note:<br><br>“${esc(flow.reason)}”<br>${esc(flow.name!)}, ${esc(flow.email!)}<br><a class="send" href="${href}">Open it in your email app</a>`,
        true,
      );
      flow = null;
    }
  }

  async function startIntro() {
    flow = { step: "name" };
    await say(`Happy to. I'll draft a short email to ${k.first} that you can send. First, what's your name?`);
    input.placeholder = "Your name";
    input.focus();
  }

  // ---------------------------------------------------------------- dispatch
  async function handle(text: string) {
    if (busy || !text.trim()) return;
    busy = true;
    chips.hidden = true;
    add("you", text);
    history.push({ role: "user", content: text });

    try {
      if (flow) {
        await introStep(text);
        return;
      }
      const yes = /^(yes|yeah|yep|sure|ok|okay|please|go ahead)\b/.test(norm(text).trim());
      if (offeredIntro && yes) {
        offeredIntro = false;
        return await startIntro();
      }
      offeredIntro = false;
      const local = answer(text);
      if (local === "INTRO") return await startIntro();

      const r = await remote();
      if (r) {
        await say(r);
        history.push({ role: "assistant", content: r });
        return;
      }
      if (local === "UNKNOWN") {
        await say(
          `I don't know that one; I only know what's on this site. I can pass the question to ${k.first} directly. Want an introduction?`,
        );
        offeredIntro = true;
        return;
      }
      await say(local);
      history.push({ role: "assistant", content: local });
      if (/introduction\?$/.test(local)) offeredIntro = true;
    } finally {
      busy = false;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    handle(v);
  });
  chips.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (b) handle(b.textContent || "");
  });
}
