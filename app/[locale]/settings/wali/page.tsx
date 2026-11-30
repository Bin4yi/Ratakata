import { getTranslations, setRequestLocale } from "next-intl/server";
import manifest from "@/public/assets/wali/manifest.json";
import { Wali, type WaliMood } from "@/components/mascot/Wali";

const MOODS: WaliMood[] = ["base", "wave", "thinking", "celebrate", "warning", "idea", "explore", "learn", "market", "ship", "camera", "listen", "handshake", "oops", "sleep", "language"];

type Entry = { still: string; webp?: string; gif?: string; webpKb?: number; gifKb?: number; stillKb?: number };

/** Every Wali mood, still and animated — for judges and quick visual checks. */
export default async function WaliGallery({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("wali");
  const moods = (manifest as { moods: Record<string, Entry> }).moods;
  return (
    <div className="pt-2">
      <h1 className="text-2xl font-bold text-primary">{t("gallery")}</h1>
      <p className="mb-4 text-muted">{t("galleryIntro")}</p>
      <ul className="grid grid-cols-2 gap-3">
        {MOODS.map((m) => {
          const e = moods[m];
          return (
            <li key={m} className="card flex flex-col items-center gap-1 p-3 text-center">
              <Wali mood={m} size="md" />
              <p className="font-semibold">{m}</p>
              <p className="text-xs text-muted">{t(m)}</p>
              {e ? (
                <p className="text-xs text-muted">
                  {e.webp ? `WebP ${e.webpKb} KB · GIF ${e.gifKb} KB` : `PNG ${e.stillKb} KB`}
                  {e.gif && (
                    <>
                      {" · "}
                      <a href={e.gif} download>
                        GIF ↓
                      </a>
                    </>
                  )}
                </p>
              ) : (
                <p className="text-xs text-clay-ink">not generated</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
