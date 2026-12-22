import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/server/api";
import { getLang } from "@/lib/server/lang";

export const metadata: Metadata = {
  title: { default: "AccessPath BD", template: "%s · AccessPath BD" },
  description:
    "Find verified accessibility information for university campuses and nearby public buildings in Bangladesh: ramps, lifts, toilets, parking and more.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, lang] = await Promise.all([getCurrentUser(), getLang()]);
  return (
    <html lang={lang} data-text={user?.textSize ?? "standard"} data-contrast={user?.highContrast ? "high" : undefined} data-motion={user?.reduceMotion ? "reduce" : undefined}>
      <body className="min-h-screen font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
