import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/data/hs-codes";
import { Liyawela, LotusRosette, PalapethiEdge } from "@/components/patterns";

export const dynamic = "force-dynamic";

interface ProjectData {
  title?: string;
  listing?: { title: string; description: string; bullets: string[]; story: string };
  listingStatus?: string;
}

async function load(slug: string) {
  const p = await db.project.findUnique({ where: { slug }, include: { user: true } });
  if (!p) return null;
  const data = JSON.parse(p.data) as ProjectData;
  // Only show text the maker has approved.
  const approved = data.listingStatus === "approved" ? data.listing : undefined;
  return { p, approved };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await load(slug).catch(() => null);
  return { title: r ? `${r.p.user.name} — ${r.approved?.title ?? r.p.title} · Ratakata` : "Maker · Ratakata", description: r?.approved?.story?.slice(0, 150) };
}

export default async function MakerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await load(slug);
  if (!r) notFound();
  const { p, approved } = r;
  const product = getProduct(p.productKey);
  const url = `${process.env.PUBLIC_URL || "http://localhost:3000"}/m/${slug}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 240 });

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <article className="card relative overflow-hidden">
        <PalapethiEdge className="absolute inset-x-0 top-0 h-2.5 w-full" />
        <div className="p-5 pt-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-saffron-ink">
            <LotusRosette size={28} /> Handmade in Sri Lanka
          </div>
          <h1 className="mt-2 text-3xl font-bold text-primary">{approved?.title ?? product?.names.en ?? p.title}</h1>
          <p className="mt-1 text-muted">
            by <b>{p.user.name}</b>
            {p.user.district ? `, ${p.user.district} District` : ""}
          </p>
          <Liyawela className="my-4 h-4 w-full text-saffron" />
          {approved ? (
            <>
              <h2 className="text-xl font-bold">Meet the maker</h2>
              <p className="mt-2 italic">{approved.story}</p>
              <h2 className="mt-5 text-xl font-bold">About this piece</h2>
              <p className="mt-2 whitespace-pre-wrap">{approved.description}</p>
              <ul className="mt-3 list-disc pl-5">
                {approved.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted">The maker has not published their story yet.</p>
          )}
          <div className="mt-6 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- generated QR */}
            <img src={qr} alt={`QR code for ${url}`} width={120} height={120} className="rounded-lg border border-border" />
            <p className="text-sm text-muted">Scan to share this maker&apos;s page. Every word here was approved by the maker.</p>
          </div>
        </div>
      </article>
      <p className="mt-4 text-center text-xs text-muted">Ratakata · රටකට · ரடகட</p>
    </main>
  );
}
