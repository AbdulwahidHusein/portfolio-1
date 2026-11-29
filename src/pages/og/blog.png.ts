import { textImage, pngResponse } from "../../lib/og";
import { site } from "../../content";

export async function GET() {
  return pngResponse(await textImage({ kicker: `Blog · ${site.name}`, title: "Notes from the build", footer: "AI products, agents and the systems behind them" }));
}
