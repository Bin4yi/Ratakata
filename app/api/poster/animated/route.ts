import { parseBody, serverError } from "@/lib/api";
import { AnimatedPosterIn } from "@/lib/ai/schemas";

/** Animated social post (GIF or animated WebP), rendered in code from the real product photo. */
export async function POST(req: Request) {
  const p = await parseBody(req, AnimatedPosterIn);
  if (!p.ok) return p.res;
  try {
    // Loaded on demand: sharp is a native module, so only the poster routes depend on it.
    const { renderAnimatedPost } = await import("@/lib/media/poster");
    const { buf, type } = await renderAnimatedPost(p.data);
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
  } catch (e) {
    return serverError(e);
  }
}
