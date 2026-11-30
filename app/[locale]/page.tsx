import { ChevronRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BatikCrackle, StepBadge, VineCircuit } from "@/components/patterns";
import { Wali, type WaliMood } from "@/components/mascot/Wali";
import { GoldenRule } from "@/components/ui";
import { Art } from "@/components/ui/Art";
import { HomeGreeting, HomeProjects } from "./HomeClient";

const STEPS: { n: 1 | 2 | 3 | 4; href: string; mood: WaliMood }[] = [
  { n: 1, href: "/discover", mood: "explore" },
  { n: 2, href: "/learn", mood: "learn" },
  { n: 3, href: "/market", mood: "market" },
  { n: 4, href: "/sell", mood: "ship" },
];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <>
      <section className="relative -mx-4 overflow-hidden px-4 pb-4 pt-3">
        <BatikCrackle className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <HomeGreeting />
            <h1 className="mt-1 text-[1.6rem] font-bold leading-tight text-primary">{t("heroTitle")}</h1>
            <p className="mt-2 text-muted">{t("heroSub")}</p>
          </div>
          <Wali mood="wave" size="md" priority className="self-start" />
        </div>
        <VineCircuit className="relative mt-2 h-14 w-full" />
        <Link href="/discover" className="btn btn-primary relative mt-2 w-full text-lg">
          {t("start")}
          <ChevronRight aria-hidden="true" />
        </Link>
      </section>

      <GoldenRule className="mb-5" />


      <h2 className="mb-3 text-xl font-bold">{t("journey")}</h2>
      <ol className="space-y-3">
        {STEPS.map((s) => (
          <li key={s.n}>
            <Link href={s.href} className="card flex items-center gap-3 p-3 text-text no-underline transition-transform active:scale-[0.99]">
              <StepBadge n={s.n} />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold leading-snug">{t(`steps.${s.n}.title`)}</h3>
                <p className="text-sm text-muted">{t(`steps.${s.n}.desc`)}</p>
              </div>
              <Wali mood={s.mood} size="sm" />
            </Link>
          </li>
        ))}
      </ol>

      <div className="card mt-6 overflow-hidden">
        <Art name="hero-home" hero alt={t("heroAlt")} />
      </div>

      <HomeProjects />
    </>
  );
}
