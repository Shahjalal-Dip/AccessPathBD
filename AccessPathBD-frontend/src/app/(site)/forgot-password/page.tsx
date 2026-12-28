import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { ForgotForm } from "@/components/AccountForms";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPage() {
  const lang = await getLang();
  return (
    <AuthShell lang={lang} title={tr(lang, "forgot.title")} subtitle={tr(lang, "forgot.sub")} sideTitle={tr(lang, "forgot.sideT")} sideText={tr(lang, "forgot.sideP")} bnNote={lang === "en" ? tr("bn", "forgot.bn") : undefined}
      sideNote="For your safety, never share a password reset link.">
      <ForgotForm lang={lang} />
    </AuthShell>
  );
}
