import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { ResetForm } from "@/components/AccountForms";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const lang = await getLang();
  return (
    <AuthShell lang={lang} title={tr(lang, "reset.title")} subtitle={tr(lang, "reset.sub")} sideTitle={tr(lang, "reset.sideT")} sideText={tr(lang, "reset.sideP")} bnNote={lang === "en" ? tr("bn", "reset.bn") : undefined}
      sideNote="After a successful reset, you will return to sign in with your new password.">
      <ResetForm token={token} lang={lang} />
    </AuthShell>
  );
}
