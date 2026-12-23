"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Alert, Button, btn, cx, Field, inputCls } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import { tr, type Lang } from "@/lib/i18n";
import type { User } from "@/lib/types";

export function ForgotForm({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    setBusy(true); setError("");
    try {
      await apiFetch("/auth/forgot-password", { method: "POST", ...jsonBody({ email }) });
      setSent(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <div className="space-y-4">
        <Alert tone="success" title={t("forgot.done")}>{t("forgot.doneP")}</Alert>
        <Link href="/login" className="inline-block text-sm font-semibold text-brand hover:underline">← {t("forgot.back")}</Link>
      </div>
    );
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Link href="/login" className="inline-block text-sm font-semibold text-brand hover:underline">← {t("forgot.back")}</Link>
      <p className="text-sm text-muted">Use the email address associated with your AccessPath BD account. You do not need to create a new account.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label={t("f.email")} htmlFor="email" required>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder={t("f.emailPh")} className={inputCls} />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t("forgot.send")}</Button>
      <Alert title="Your account stays private">If an account exists for this email, a reset link will be sent. For privacy, the same confirmation is shown for every request.</Alert>
    </form>
  );
}

export function ResetForm({ token, lang }: { token?: string; lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const router = useRouter();
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const pw = String(f.get("password") ?? "");
    const errs: Record<string, string> = {};
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) errs.password = "At least 8 characters, with a letter and a number.";
    if (pw !== f.get("confirm")) errs.confirm = "Passwords do not match.";
    setFieldErr(errs); setError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await apiFetch("/auth/reset-password", { method: "POST", ...jsonBody({ token, password: pw }) });
      setDone(true);
      setTimeout(() => router.push("/login"), 2500);
    } catch (err) {
      setError(errorText(err)); setBusy(false);
    }
  }

  if (!token)
    return (
      <div className="space-y-4">
        <Alert tone="warning" title={t("reset.expired")}>This link is missing its token. Request a new one with your account email.</Alert>
        <Link href="/forgot-password" className={btn("primary")}>{t("reset.request")}</Link>
      </div>
    );
  if (done)
    return (
      <div className="space-y-3">
        <Alert tone="success" title="Password reset">Your password has been changed. Taking you to sign in…</Alert>
        <Link href="/login" className="text-sm font-semibold text-brand hover:underline">Go to sign in →</Link>
      </div>
    );
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && (
        <Alert tone="error">{error} <Link href="/forgot-password" className="font-semibold underline">{t("reset.request")}</Link></Alert>
      )}
      <Field label={t("f.newPassword")} htmlFor="password" required error={fieldErr.password}>
        <PasswordInput lang={lang} id="password" name="password" autoComplete="new-password" required placeholder="Enter a new password" />
      </Field>
      <Field label={t("f.confirm")} htmlFor="confirm" required error={fieldErr.confirm}>
        <PasswordInput lang={lang} id="confirm" name="confirm" autoComplete="new-password" required placeholder="Repeat your new password" />
      </Field>
      <div className="rounded-lg bg-slate-50 p-3 text-xs text-muted"><p className="font-semibold text-navy">Use a strong password</p>At least 8 characters, including a letter and a number.</div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t("reset.btn")}</Button>
      <div className="rounded-lg bg-slate-50 p-3 text-xs text-muted">
        <p className="font-semibold text-navy">{t("reset.expired")}</p>
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">{t("reset.request")} →</Link>
      </div>
    </form>
  );
}


export function CheckEmailPanel({ email, verified, lang }: { email: string; verified: boolean; lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function resend() {
    setBusy(true); setMsg(""); setError("");
    try {
      const r = await apiFetch<{ message: string }>("/auth/resend-verification", { method: "POST" });
      setMsg(r.message);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (verified)
    return (
      <div className="space-y-4">
        <Alert tone="success" title="Your email is verified">Thank you. Your account is fully set up.</Alert>
        <Link href="/dashboard" className={btn("primary")}>Go to my dashboard</Link>
      </div>
    );
  return (
    <div className="space-y-4">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-mint text-brand"><Mail className="h-5 w-5" aria-hidden /></span>
      <h2 className="text-lg font-bold">{t("check.sent")}</h2>
      <p className="text-sm text-muted">We sent a verification link to:</p>
      <p className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold">{email}</p>
      <p className="text-sm text-muted">Open the email and select the link. You can keep using the site meanwhile; verifying helps us keep contributions connected to the right account.</p>
      {msg && <Alert tone="success">{msg}. Check your inbox and spam folder.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <Button size="lg" className="w-full" loading={busy} onClick={resend}>{t("check.resend")}</Button>
      <Link href="/dashboard" className="block text-sm font-semibold text-brand hover:underline">Continue to my dashboard →</Link>
    </div>
  );
}


export function VerifyRunner({ token }: { token?: string }) {
  const [state, setState] = useState<"idle" | "working" | "ok" | "fail">(token ? "idle" : "fail");
  const [error, setError] = useState(token ? "" : "This link is missing its token.");

  async function run() {
    setState("working");
    try {
      await apiFetch("/auth/verify-email", { method: "POST", ...jsonBody({ token }) });
      setState("ok");
    } catch (e) {
      setError(errorText(e)); setState("fail");
    }
  }

  return (
    <div className="space-y-4">
      {state === "ok" ? (
        <>
          <span className="flex items-center gap-2 text-lg font-bold text-brand"><CheckCircle2 className="h-6 w-6" aria-hidden /> Email verified</span>
          <p className="text-sm text-muted">Thank you. You can now sign in and keep contributing.</p>
          <Link href="/login" className={btn("primary")}>Continue to sign in</Link>
        </>
      ) : state === "fail" ? (
        <>
          <Alert tone="error" title="We could not verify this link">{error}</Alert>
          <Link href="/check-email" className={btn("outline")}>Request a new verification email</Link>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">Confirm that you want to verify this email address for your AccessPath BD account.</p>
          <Button size="lg" loading={state === "working"} onClick={run} className={cx("w-full sm:w-auto")}>Verify my email</Button>
        </>
      )}
    </div>
  );
}

export function SettingsForm({ user }: { user: User }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [contrast, setContrast] = useState(user.highContrast);
  const [motion, setMotion] = useState(user.reduceMotion);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError(""); setSaved(false);
    try {
      const lang = String(f.get("preferredLanguage"));
      await apiFetch("/auth/profile", {
        method: "PATCH",
        ...jsonBody({
          fullName: String(f.get("fullName")).trim(), affiliation: String(f.get("affiliation") ?? ""), phone: String(f.get("phone") ?? ""),
          institution: String(f.get("institution") ?? ""), preferredLanguage: lang, textSize: f.get("textSize"), highContrast: contrast, reduceMotion: motion,
        }),
      });
      document.cookie = `ap_lang=${lang}; path=/; max-age=31536000; samesite=lax`;
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const Toggle = ({ on, set, label, hint }: { on: boolean; set: (v: boolean) => void; label: string; hint: string }) => (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-line p-3">
      <div><p className="text-sm font-semibold">{label}</p><p className="text-xs text-muted">{hint}</p></div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-slate-300")}>
        <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {saved && <Alert tone="success" title="Settings saved" />}
      <section className="rounded-xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-bold">Profile &amp; contact</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="fullName" required><input id="fullName" name="fullName" defaultValue={user.fullName} className={inputCls} /></Field>
          <Field label="Affiliation" htmlFor="affiliation"><input id="affiliation" name="affiliation" defaultValue={user.affiliation ?? ""} placeholder="e.g. Student" className={inputCls} /></Field>
          <Field label="Email address" htmlFor="email" hint={user.emailVerifiedAt ? "Email verified" : "Not verified yet"}><input id="email" value={user.email} disabled className={inputCls} /></Field>
          <Field label="Phone number (optional)" htmlFor="phone" hint="Only used to contact you about your reports."><input id="phone" name="phone" inputMode="tel" defaultValue={user.phone ?? ""} className={inputCls} /></Field>
          <div className="sm:col-span-2"><Field label="Campus / institution (optional)" htmlFor="institution"><input id="institution" name="institution" defaultValue={user.institution ?? ""} className={inputCls} /></Field></div>
        </div>
        {!user.emailVerifiedAt && <p className="mt-3 text-sm"><Link href="/check-email" className="font-semibold text-brand hover:underline">Verify your email →</Link></p>}
      </section>

      <section className="rounded-xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-bold">Language &amp; accessibility preferences</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Preferred language" htmlFor="preferredLanguage">
            <select id="preferredLanguage" name="preferredLanguage" defaultValue={user.preferredLanguage} className={inputCls}><option value="en">English</option><option value="bn">বাংলা (Bangla)</option></select>
          </Field>
          <Field label="Text size" htmlFor="textSize" hint="Applies to AccessPath BD pages.">
            <select id="textSize" name="textSize" defaultValue={user.textSize} className={inputCls}><option value="standard">Standard (100%)</option><option value="large">Large (112%)</option><option value="x-large">Extra large (125%)</option></select>
          </Field>
        </div>
        <div className="mt-4 space-y-3">
          <Toggle on={contrast} set={setContrast} label="Higher contrast" hint="Stronger borders and darker secondary text." />
          <Toggle on={motion} set={setMotion} label="Reduce motion" hint="Turns off animations and transitions." />
        </div>
        <p className="mt-3 text-xs text-muted">These preferences are saved to your account and are not shared. We do not ask for medical information.</p>
      </section>

      <div className="flex gap-3">
        <Button type="submit" size="lg" loading={busy}>Save changes</Button>
        <Button type="button" variant="outline" size="lg" onClick={() => router.refresh()}>Cancel</Button>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = String(f.get("next"));
    if (next !== f.get("confirm")) return setError("The new passwords do not match.");
    setBusy(true); setError("");
    try {
      await apiFetch("/auth/change-password", { method: "POST", ...jsonBody({ currentPassword: f.get("current"), newPassword: next }) });
      setOk(true); setOpen(false);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {ok && <Alert tone="success" title="Password changed" className="mb-3" />}
      {!open ? (
        <Button variant="outline" onClick={() => { setOpen(true); setOk(false); }}>Change password</Button>
      ) : (
        <form onSubmit={submit} className="max-w-md space-y-4" noValidate>
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="Current password" htmlFor="current" required><PasswordInput id="current" name="current" autoComplete="current-password" required /></Field>
          <Field label="New password" htmlFor="next" required hint="At least 8 characters, with a letter and a number."><PasswordInput id="next" name="next" autoComplete="new-password" required /></Field>
          <Field label="Confirm new password" htmlFor="confirm" required><PasswordInput id="confirm" name="confirm" autoComplete="new-password" required /></Field>
          <div className="flex gap-2"><Button type="submit" loading={busy}>Update password</Button><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button></div>
        </form>
      )}
    </div>
  );
}
