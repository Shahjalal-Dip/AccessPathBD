import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/server/api";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next } = await searchParams;
  const [user, lang] = await Promise.all([getCurrentUser(), getLang()]);
  if (user) redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  return (
    <AuthShell lang={lang} title={tr(lang, "login.title")} subtitle={tr(lang, "login.sub")} sideTitle={tr(lang, "login.sideT")} sideText={tr(lang, "login.sideP")} bnNote={lang === "en" ? tr("bn", "login.bn") : undefined}
      sideNote="Use a personal device for your account. Keep your password private.">
      <LoginForm next={next} lang={lang} />
    </AuthShell>
  );
}
