/**
 * Social share images (1200×630), rendered at build time with Satori + resvg.
 * Used by /og-image.png (home), /og/blog.png and /og/<post>.png.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { site } from "../content";

const require = createRequire(import.meta.url);
const font = (w: number) => readFileSync(require.resolve(`@fontsource/jost/files/jost-latin-${w}-normal.woff`));
const fonts = [
  { name: "Jost", data: font(500), weight: 500 as const, style: "normal" as const },
  { name: "Jost", data: font(600), weight: 600 as const, style: "normal" as const },
];

const INK = "#0d0d0d";
const SAND = "#b7ab98";
const ORANGE = "#eb5939";
const W = 1200;
const H = 630;

// Satori takes React-like element objects; this keeps the markup readable.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children },
});

const logo = (size = 64) =>
  h(
    "div",
    {
      width: size,
      height: size,
      borderRadius: size,
      background: SAND,
      color: INK,
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.5,
      fontWeight: 600,
    },
    "A",
  );

const glow = h("div", {
  position: "absolute",
  right: -260,
  bottom: -320,
  width: 820,
  height: 820,
  borderRadius: 820,
  background: "radial-gradient(circle, rgba(235,89,57,0.34) 0%, rgba(235,89,57,0) 68%)",
});

async function png(node: Node) {
  const svg = await satori(node as never, { width: W, height: H, fonts });
  return new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
}

let photo: string | undefined;
async function portrait() {
  if (!photo) {
    const buf = await sharp(join(process.cwd(), "src/assets/profile.jpg"))
      .resize(420, 630, { fit: "cover", position: "top" })
      .grayscale()
      .jpeg({ quality: 82 })
      .toBuffer();
    photo = `data:image/jpeg;base64,${buf.toString("base64")}`;
  }
  return photo;
}

/** Home page / default share image: name, role, portrait. */
export async function homeImage() {
  const [first, ...last] = site.name.toUpperCase().split(" ");
  return png(
    h(
      "div",
      { width: W, height: H, background: INK, color: SAND, fontFamily: "Jost", position: "relative", overflow: "hidden" },
      glow,
      h(
        "div",
        { flexDirection: "column", justifyContent: "space-between", padding: "64px 0 60px 72px", width: 780 },
        logo(),
        h(
          "div",
          { flexDirection: "column" },
          h("div", { fontSize: 112, fontWeight: 600, lineHeight: 0.92, letterSpacing: -4 }, first),
          h("div", { fontSize: 112, fontWeight: 600, lineHeight: 0.92, letterSpacing: -4 }, last.join(" ")),
          h(
            "div",
            { marginTop: 30, fontSize: 30, fontWeight: 500, letterSpacing: 6, color: ORANGE },
            site.role.toUpperCase(),
          ),
        ),
        h(
          "div",
          { fontSize: 24, fontWeight: 500, letterSpacing: 2, opacity: 0.6 },
          site.url.replace(/^https?:\/\//, ""),
        ),
      ),
      h(
        "div",
        { position: "absolute", right: 0, top: 0, width: 420, height: H },
        { type: "img", props: { src: await portrait(), width: 420, height: H, style: { opacity: 0.9 } } },
        h("div", {
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, ${INK} 0%, rgba(13,13,13,0) 45%)`,
        }),
      ),
    ),
  );
}

/** Text card for the blog index and for each post. */
export async function textImage(opts: { kicker: string; title: string; footer?: string }) {
  const len = opts.title.length;
  const size = len > 90 ? 56 : len > 60 ? 66 : len > 36 ? 80 : 96;
  return png(
    h(
      "div",
      {
        width: W,
        height: H,
        background: INK,
        color: SAND,
        fontFamily: "Jost",
        position: "relative",
        overflow: "hidden",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        padding: "60px 72px",
      },
      glow,
      h(
        "div",
        { alignItems: "center", gap: 22 },
        logo(56),
        h("div", { fontSize: 22, fontWeight: 500, letterSpacing: 7, opacity: 0.7 }, opts.kicker.toUpperCase()),
      ),
      h("div", { fontSize: size, fontWeight: 600, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }, opts.title),
      h(
        "div",
        { justifyContent: "space-between", fontSize: 24, fontWeight: 500, letterSpacing: 2 },
        h("div", { color: ORANGE }, opts.footer ?? ""),
        h("div", { opacity: 0.6 }, site.url.replace(/^https?:\/\//, "")),
      ),
    ),
  );
}

export const pngResponse = (body: Buffer) =>
  new Response(new Uint8Array(body), { headers: { "Content-Type": "image/png" } });
