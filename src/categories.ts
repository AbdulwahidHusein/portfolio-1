/**
 * Blog categories. Posts can only use these (the build fails on a typo),
 * and the blog index shows them as filters in this order.
 * Add, rename or reorder here; nothing else needs to change.
 */
export const CATEGORIES = [
  "AI Engineering",
  "LLMs",
  "AI Agents",
  "RAG",
  "Automation",
  "System Design",
  "Full-Stack",
  "Freelancing",
] as const;

export type Category = (typeof CATEGORIES)[number];
