import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/server/api";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getLang()]);
  if (user) redirect("/dashboard");
  return (
    <AuthShell lang={lang} title={tr(lang, "reg.title")} subtitle={tr(lang, "reg.sub")} sideTitle={tr(lang, "reg.sideT")} sideText={tr(lang, "reg.sideP")} bnNote={lang === "en" ? tr("bn", "reg.bn") : undefined}
      sideNote="Registration is for community contributors. Administrator access is assigned separately, never through public sign up.">
      <RegisterForm lang={lang} />
    </AuthShell>
  );
}
