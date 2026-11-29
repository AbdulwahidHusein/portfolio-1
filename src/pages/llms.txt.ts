/**
 * llms.txt for AI assistants and agents, generated from src/content.ts so it
 * never drifts from the site. (Google Search doesn't use it; other AI tools may.)
 */
import { site, services, projects, history, testimonials, roles } from "../content";
import { getPosts } from "../lib/blog";

export async function GET() {
  const posts = await getPosts();
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## What he does",
    ...services.map((s) => `- ${s.word}: ${s.main}`),
    "",
    "## Selected work",
    ...projects.map((p) => `- ${p.name}${p.link ? ` (${p.link})` : ""}: ${p.main}${p.stack.length ? ` Stack: ${p.stack.join(", ")}.` : ""}`),
    "",
    "## Experience",
    ...roles.map((r) => `- ${r.company}${r.dates ? ` (${r.dates.replace(/\s*–\s*/, "–")})` : ""}, ${r.title}: ${r.summary}`),
    "",
    "## Education",
    ...history.filter((h) => !roles.some((r) => r.company === h.company)).map((h) => `- ${h.title}, ${h.company}`),
    "",
    "## What clients say",
    ...testimonials.map((t) => `- ${t.name}, ${t.role}, ${t.company}: "${t.quote}"`),
    ...(posts.length
      ? ["", "## Blog", ...posts.map((p) => `- [${p.data.title}](${site.url}/blog/${p.id}/): ${p.data.description}`)]
      : []),
    "",
    "## Links",
    `- Website: ${site.url}/`,
    `- Hire on Upwork: ${site.social.upwork}`,
    `- LinkedIn: ${site.social.linkedin}`,
    `- GitHub: ${site.social.github}`,
    `- Email: ${site.social.email}`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
