import { cookies } from "next/headers";
import type { Lang } from "./types";

export const LANG_COOKIE = "meralo_lang";

export function normalizeLang(value: string | undefined | null): Lang {
  return value === "st" ? "st" : "en";
}

export function getLang(): Lang {
  return normalizeLang(cookies().get(LANG_COOKIE)?.value);
}
