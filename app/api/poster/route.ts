import { parseBody, serverError } from "@/lib/api";
import { PosterIn } from "@/lib/ai/schemas";

/** Static poster PNG from the maker's real photo + the approved caption (no AI images). */
export async function POST(req: Request) {
  const p = await parseBody(req, PosterIn);
  if (!p.ok) return p.res;
  try {
    // Loaded on demand: sharp is a native module, so only the poster routes depend on it.
    const { renderPoster } = await import("@/lib/media/poster");
    const png = await renderPoster(p.data);
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
  } catch (e) {
    return serverError(e);
  }
}
