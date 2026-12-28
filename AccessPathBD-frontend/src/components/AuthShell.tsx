import type { ReactNode } from "react";
import { Accessibility } from "lucide-react";
import { Container } from "@/components/ui";
import { LangToggle } from "@/components/LangToggle";
import type { Lang } from "@/lib/i18n";


export function AuthShell({
  title, subtitle, children, sideTitle, sideText, sideNote, bnNote, lang, loggedIn,
}: { title: string; subtitle: string; children: ReactNode; sideTitle: string; sideText: string; sideNote?: string; bnNote?: string; lang: Lang; loggedIn?: boolean }) {
  return (
    <Container className="py-8">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mb-6 mt-1 text-muted">{subtitle}</p>
        </div>
        <LangToggle lang={lang} loggedIn={loggedIn} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="h-fit rounded-xl border border-line bg-white p-6 shadow-card">{children}</div>
        <aside className="h-fit rounded-xl bg-mint p-6">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-brand shadow-card"><Accessibility className="h-5 w-5" aria-hidden /></span>
          <h2 className="mt-4 text-lg font-bold">{sideTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy/80">{sideText}</p>
          <div aria-hidden className="mt-6 grid h-40 place-items-center rounded-xl bg-white/70 text-brand/30">
            <Accessibility className="h-20 w-20" strokeWidth={1} />
          </div>
          {bnNote && <p lang="bn" className="mt-4 text-sm text-navy/80">{bnNote}</p>}
          {sideNote && <p className="mt-3 text-xs text-muted">{sideNote}</p>}
        </aside>
      </div>
    </Container>
  );
}
