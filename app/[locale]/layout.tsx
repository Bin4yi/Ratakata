import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { BeeraluLace } from "@/components/patterns";
import { BottomNav } from "@/components/shell/BottomNav";
import { ClientRoot } from "@/components/shell/ClientRoot";
import { TopBar } from "@/components/shell/TopBar";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Display/script fonts use display: optional — on slow networks the first paint keeps the system
// font (Android ships Noto Sinhala/Tamil), so text never waits for a download (better LCP).
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "optional", weight: ["700"] });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-sinhala", display: "optional", weight: ["400", "700"], preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", display: "optional", weight: ["400", "700"], preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common" });
  return {
    title: { default: `${t("appName")} — Ratakata`, template: `%s · ${t("appName")}` },
    description: t("tagline"),
    applicationName: "Ratakata",
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: "Ratakata", statusBarStyle: "default" },
    openGraph: { title: "Ratakata", description: t("tagline"), images: ["/assets/og-image.jpg"] },
    alternates: { languages: { si: "/si", ta: "/ta", en: "/en" } },
    metadataBase: new URL(process.env.PUBLIC_URL || "http://localhost:3000"),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#7a1f1f" },
    { media: "(prefers-color-scheme: dark)", color: "#14110f" },
  ],
};

/** Applies theme and motion settings before first paint (no flash). */
const BOOT = `try{var s=JSON.parse(localStorage.getItem('ratakata:v1')||'{}').settings||{};var d=s.theme==='dark'||(s.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);var c=document.documentElement.classList;if(d)c.add('dark');if(s.reduceMotion)c.add('reduce-motion');if(s.dataSaver)c.add('data-saver')}catch(e){}`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    <html lang={locale} className={`${inter.variable} ${fraunces.variable} ${sinhala.variable} ${tamil.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <BeeraluLace />
          <TopBar />
          <main id="main" className="pb-nav mx-auto w-full max-w-2xl px-4 pt-2">
            {children}
          </main>
          <BottomNav />
          <ClientRoot />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
