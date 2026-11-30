import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { VisionIn } from "@/lib/ai/schemas";
import { detectMaterials } from "@/lib/services/discover";

/** Step 1a: photos of nearby materials → list of materials (AI vision). */
export async function POST(req: Request) {
  const p = await parseBody(req, VisionIn);
  if (!p.ok) return p.res;
  try {
    const { data, meta } = await detectMaterials(p.data.locale, p.data.images);
    return NextResponse.json({ materials: data.materials, meta });
  } catch (e) {
    return serverError(e);
  }
}
