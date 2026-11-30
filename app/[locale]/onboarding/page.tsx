import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { Onboarding } from "./Onboarding";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
