import { setRequestLocale } from "next-intl/server";
import { Officer } from "./Officer";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Officer />;
}
