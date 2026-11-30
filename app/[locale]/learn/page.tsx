import { setRequestLocale } from "next-intl/server";
import { Learn } from "./Learn";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Learn />;
}
