import "server-only";
import { cookies } from "next/headers";
import { asLang, type Lang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/server/api";

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get("ap_lang")?.value;
  if (c) return asLang(c);
  return asLang((await getCurrentUser())?.preferredLanguage);
}
