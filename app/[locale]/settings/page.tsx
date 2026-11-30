import { setRequestLocale } from "next-intl/server";
import { Settings } from "./Settings";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Settings />;
}
