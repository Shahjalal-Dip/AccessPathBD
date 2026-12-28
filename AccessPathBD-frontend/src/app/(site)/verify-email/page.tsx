import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { VerifyRunner } from "@/components/AccountForms";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const lang = await getLang();
  return (
    <AuthShell lang={lang} title="Verify your email" subtitle="One click to confirm your address." sideTitle={tr(lang, "check.sideT")} sideText={tr(lang, "check.sideP")}>
      <VerifyRunner token={token} />
    </AuthShell>
  );
}
