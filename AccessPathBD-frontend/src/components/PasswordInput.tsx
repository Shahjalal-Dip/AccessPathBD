"use client";
import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputCls } from "@/components/ui";
import { tr, type Lang } from "@/lib/i18n";

export function PasswordInput({ lang = "en", ...props }: InputHTMLAttributes<HTMLInputElement> & { lang?: Lang }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${inputCls} pr-16`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-brand"
      >
        {show ? <EyeOff className="h-3.5 w-3.5" aria-hidden /> : <Eye className="h-3.5 w-3.5" aria-hidden />}
        {show ? tr(lang, "f.hide") : tr(lang, "f.show")}
      </button>
    </div>
  );
}
