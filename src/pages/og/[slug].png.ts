import type { APIRoute, GetStaticPaths } from "astro";
import { textImage, pngResponse } from "../../lib/og";
import { getPosts, type Post } from "../../lib/blog";
import { site } from "../../content";

export const getStaticPaths: GetStaticPaths = async () =>
  (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Post };
  return pngResponse(
    await textImage({ kicker: `Blog · ${site.name}`, title: post.data.title, footer: post.data.tags.slice(0, 3).join(" · ") }),
  );
};
