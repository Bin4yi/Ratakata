import { setRequestLocale } from "next-intl/server";
import { Approvals } from "./Approvals";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Approvals />;
}
