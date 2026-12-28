import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUser } from "@/lib/server/api";
import { getLang } from "@/lib/server/lang";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, lang] = await Promise.all([getCurrentUser(), getLang()]);
  return (
    <>
      <Navbar user={user} lang={lang} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
