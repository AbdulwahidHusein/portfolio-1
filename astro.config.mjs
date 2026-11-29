// @ts-check
import { readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const SITE = "https://abdulwahidhussen.com";

// The blog index is noindexed while there are no published posts, so it must
// stay out of the sitemap too (a sitemap should only list indexable pages).
const hasPosts = (() => {
  try {
    return readdirSync("./src/blog")
      .filter((f) => /\.mdx?$/.test(f))
      .some((f) => !/^draft:\s*true\s*$/m.test(readFileSync(`./src/blog/${f}`, "utf8")));
  } catch {
    return false;
  }
})();

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: "ignore",
  build: { format: "directory" },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/404") && (hasPosts || page !== `${SITE}/blog/`),
    }),
  ],
  markdown: {
    // Code highlighting for blog posts (built into Astro, no extra dependency)
    shikiConfig: { theme: "vesper", wrap: false },
  },
});
