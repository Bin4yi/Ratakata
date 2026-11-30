"use client";

import { ExternalLink, QrCode } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useOrigin } from "@/lib/client/hooks";
import type { Project } from "@/lib/client/types";
import { Card } from "@/components/ui";

/** Public maker page link + QR code to print on product tags. */
export function MakerPageSection({ project }: { project: Project }) {
  const t = useTranslations("market");
  const [qr, setQr] = useState<string | null>(null);
  const origin = useOrigin();
  const url = `${origin}/m/${project.slug}`;

  useEffect(() => {
    if (!origin) return;
    const full = `${origin}/m/${project.slug}`;
    // qrcode is loaded only when this card renders (keeps it out of the main bundle).
    import("qrcode").then((QR) => QR.toDataURL(full, { margin: 1, width: 360, color: { dark: "#1E1A17", light: "#FFFAF0" } }).then(setQr));
  }, [origin, project.slug]);

  return (
    <Card title={t("makerPage")}>
      <p className="-mt-2 mb-3 text-sm text-muted">{t("makerPageHint")}</p>
      <div className="flex flex-wrap items-center gap-4">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element -- generated QR data URL
          <img src={qr} alt={`QR: ${url}`} width={144} height={144} className="rounded-xl border border-border" />
        ) : (
          <span className="grid h-36 w-36 place-items-center rounded-xl bg-surface-2">
            <QrCode aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <p className="break-all text-sm">{url}</p>
          <a href={`/m/${project.slug}`} target="_blank" rel="noopener" className="btn btn-ghost">
            <ExternalLink aria-hidden="true" /> {t("openPage")}
          </a>
          {qr && (
            <a href={qr} download={`ratakata-qr-${project.slug}.png`} className="btn btn-ghost ml-2">
              QR ↓
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
