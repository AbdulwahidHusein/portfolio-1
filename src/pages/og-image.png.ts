import { homeImage, pngResponse } from "../lib/og";

export async function GET() {
  return pngResponse(await homeImage());
}
