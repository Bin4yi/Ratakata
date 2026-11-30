import { defineRouting } from "next-intl/routing";

export const locales = ["si", "ta", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as Locale) || "si",
  localePrefix: "always",
  // Sinhala is the default for first-time visitors; the language picked on onboarding is remembered in a cookie.
  localeDetection: false,
});
