import Link from "next/link";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto grid min-h-screen max-w-md place-items-center px-4 text-center">
      <div>
        <p className="text-5xl font-bold text-brand">404</p>
        <h1 className="mt-3 text-2xl font-bold">We couldn&apos;t find that page</h1>
        <p className="mt-2 text-sm text-muted">It may have moved, or the link may be wrong.</p>
        <Link href="/" className={btn("primary", "md", "mt-5")}>Back to home</Link>
      </div>
    </main>
  );
}
