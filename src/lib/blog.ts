import { existsSync } from "node:fs";
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** Published posts, newest first. Drafts show up only in `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
  // The file check guards against Astro's content cache keeping a post after
  // its markdown file was deleted (it happens when the folder becomes empty).
  const posts = await getCollection(
    "blog",
    (p) => (import.meta.env.DEV || !p.data.draft) && (!p.filePath || existsSync(p.filePath)),
  );
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Minutes to read, at ~230 words per minute; code blocks count a bit less. */
export function readingTime(body = ""): number {
  const code = (body.match(/```[\s\S]*?```/g) ?? []).join(" ");
  const prose = body.replace(/```[\s\S]*?```/g, " ");
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words(prose) / 230 + words(code) / 400));
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatShort = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export const tagSlug = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
