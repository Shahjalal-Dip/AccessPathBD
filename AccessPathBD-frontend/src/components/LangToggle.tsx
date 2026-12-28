"use client";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";

export function LangToggle({ lang, loggedIn }: { lang: Lang; loggedIn?: boolean }) {
  const router = useRouter();
  function pick(next: Lang) {
    if (next === lang) return;
    document.cookie = `ap_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    if (loggedIn)
      fetch("/bff/api/auth/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preferredLanguage: next }) }).catch(() => null);
    router.refresh();
  }
  const cls = (on: boolean) => `px-1 ${on ? "font-bold text-navy" : "text-brand hover:underline"}`;
  return (
    <div className="flex items-center text-xs" role="group" aria-label="Language">
      <button onClick={() => pick("en")} aria-pressed={lang === "en"} className={cls(lang === "en")}>English</button>
      <span className="text-line">|</span>
      <button onClick={() => pick("bn")} aria-pressed={lang === "bn"} lang="bn" className={cls(lang === "bn")}>বাংলা</button>
    </div>
  );
}
