import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { CheckEmailPanel } from "@/components/AccountForms";
import { requireUser } from "@/lib/server/api";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Check your email" };

export default async function CheckEmailPage() {
  const user = await requireUser(undefined, "/check-email");
  const lang = await getLang();
  return (
    <AuthShell lang={lang} loggedIn title={tr(lang, "check.title")} subtitle={tr(lang, "check.sub")} sideTitle={tr(lang, "check.sideT")} sideText={tr(lang, "check.sideP")} bnNote={lang === "en" ? tr("bn", "check.bn") : undefined}>
      <CheckEmailPanel email={user.email} verified={!!user.emailVerifiedAt} lang={lang} />
    </AuthShell>
  );
}
