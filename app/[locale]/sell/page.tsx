import { setRequestLocale } from "next-intl/server";
import { Sell } from "./Sell";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Sell />;
}
