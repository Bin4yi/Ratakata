import { setRequestLocale } from "next-intl/server";
import { Discover } from "./Discover";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Discover />;
}
