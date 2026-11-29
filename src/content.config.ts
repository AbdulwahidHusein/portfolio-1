import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { CATEGORIES } from "./categories";

/**
 * Blog posts: one markdown file per post in src/blog/.
 * The file name (without .md) becomes the URL: src/blog/my-post.md → /blog/my-post/
 */
const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One or two sentences. Used for SEO, social cards and the blog index. */
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      /** One or more categories from src/categories.ts. The first is the main one. */
      tags: z.array(z.enum(CATEGORIES)).min(1),
      /** Optional cover image, path relative to the markdown file. */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** Drafts are visible in `npm run dev` but never published. */
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
