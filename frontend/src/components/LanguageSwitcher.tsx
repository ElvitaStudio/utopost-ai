"use client";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const LANG_LABELS: Record<Lang, string> = { ru: "RU", en: "EN", ua: "UA" };

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`flex items-center rounded-xl p-0.5 ${className ?? ""}`}
      style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.08)" }}
    >
      {(["ru", "en", "ua"] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
          style={lang === l
            ? { background: "linear-gradient(135deg,#7c3aed,#2563eb)", color: "#fff" }
            : { color: "rgba(255,255,255,.4)" }}
        >
          {LANG_LABELS[l]}
        </button>
      ))}
    </div>
  );
}
