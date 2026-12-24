"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { routing, usePathname, useRouter } from "@/i18n/routing";

const names: Record<string, string> = {
  en: "English",
  es: "Español",
  ca: "Català",
  de: "Deutsch",
  fr: "Français",
};

// A native select: its list is drawn by the system, so the navbar's blend mode cannot invert it.
export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("Navbar");
  const [isPending, startTransition] = useTransition();

  return (
    <label className="relative cursor-pointer hover:text-zinc-400 transition-colors focus-within:underline">
      <span aria-hidden="true">{locale}</span>
      <select
        aria-label={t("language")}
        value={locale}
        disabled={isPending}
        onChange={(e) => {
          const next = e.target.value;
          startTransition(() => router.replace(pathname, { locale: next }));
        }}
        className="absolute -inset-2 opacity-0 cursor-pointer text-base text-black"
      >
        {routing.locales.map((code) => (
          <option key={code} value={code}>
            {names[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
