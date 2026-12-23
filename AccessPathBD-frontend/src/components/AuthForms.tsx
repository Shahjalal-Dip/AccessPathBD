"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, inputCls } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";
import { tr, type Lang } from "@/lib/i18n";
import type { User } from "@/lib/types";

async function post(action: "login" | "register", body: object): Promise<User> {
  const res = await fetch(`/bff/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(". ") : data?.message ?? "Something went wrong");
  return data.user as User;
}


const safeNext = (next?: string) => (next && next.startsWith("/") && !next.startsWith("//") ? next : null);

function landing(user: User, next?: string) {
  return safeNext(next) ?? (user.role === "ADMIN" ? "/admin" : user.role === "MODERATOR" ? "/admin/reports" : "/dashboard");
}

export function LoginForm({ next, lang }: { next?: string; lang: Lang }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const t = (k: string) => tr(lang, k);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const user = await post("login", { email: f.get("email"), password: f.get("password") });
      router.push(landing(user, next));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label={t("f.email")} htmlFor="email" required>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder={t("f.emailPh")} className={inputCls} />
      </Field>
      <Field label={t("f.password")} htmlFor="password" required>
        <PasswordInput lang={lang} id="password" name="password" autoComplete="current-password" required placeholder={t("f.passwordPh")} />
      </Field>
      <div className="flex justify-end text-sm">
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">{t("login.forgot")}</Link>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t("btn.signin")}</Button>
      <p className="text-center text-sm">
        {t("login.new")} <Link href="/register" className="font-semibold text-brand hover:underline">{t("login.create")}</Link>
      </p>
      <div className="border-t border-line pt-4 text-xs text-muted">
        {t("login.browse")}
        <Link href="/buildings" className="mt-2 block font-semibold text-brand hover:underline">{tr(lang, "nav.buildings")} →</Link>
      </div>
    </form>
  );
}

export function RegisterForm({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const t = (k: string) => tr(lang, k);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const errs: Record<string, string> = {};
    const pw = String(f.get("password") ?? "");
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) errs.password = "At least 8 characters, with a letter and a number.";
    if (pw !== f.get("confirm")) errs.confirm = "Passwords do not match.";
    if (!f.get("terms")) errs.terms = "Please accept the terms to continue.";
    setFieldErr(errs); setError("");
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await post("register", { fullName: f.get("fullName"), email: f.get("email"), password: pw, affiliation: String(f.get("affiliation") ?? "").trim() || undefined });
      router.push("/check-email");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <p className="text-xs text-muted">Required fields are marked with *. This creates a community contributor account.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label={t("f.fullName")} htmlFor="fullName" required>
        <input id="fullName" name="fullName" autoComplete="name" required minLength={2} placeholder={t("f.fullNamePh")} className={inputCls} />
      </Field>
      <Field label={t("f.email")} htmlFor="email" required>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder={t("f.emailPh")} className={inputCls} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("f.password")} htmlFor="password" required error={fieldErr.password}>
          <PasswordInput lang={lang} id="password" name="password" autoComplete="new-password" required placeholder="Create password" />
        </Field>
        <Field label={t("f.confirm")} htmlFor="confirm" required error={fieldErr.confirm}>
          <PasswordInput lang={lang} id="confirm" name="confirm" autoComplete="new-password" required placeholder="Repeat password" />
        </Field>
      </div>
      <div className="rounded-lg bg-slate-50 p-3 text-xs text-muted">
        <p className="font-semibold text-navy">Use a strong password</p>
        At least 8 characters, including a letter and a number. Avoid your name or email address.
      </div>
      <Field label={t("f.affiliation")} htmlFor="affiliation">
        <input id="affiliation" name="affiliation" maxLength={160} placeholder={t("f.affiliationPh")} className={inputCls} />
      </Field>
      <div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="terms" className="mt-0.5 h-4 w-4 accent-[#008a73]" />
          <span>{t("reg.terms")}</span>
        </label>
        {fieldErr.terms && <p className="mt-1 text-xs font-medium text-red-600">{fieldErr.terms}</p>}
      </div>
      <p className="text-xs text-muted">Your email is used for account access and is not shown publicly. No disability or health information is needed to register.</p>
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t("reg.create")}</Button>
      <p className="text-center text-sm">{t("reg.have")} <Link href="/login" className="font-semibold text-brand hover:underline">{t("btn.signin")}</Link></p>
    </form>
  );
}
