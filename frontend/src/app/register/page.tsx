"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import { shellTranslations } from "@/lib/i18n";
import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const t = shellTranslations[lang];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.auth.register(email, password, name || undefined);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-surface-900 px-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">{t.register_title}</h1>
          <p className="text-sm text-white/40">{t.register_subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">{t.register_name}</label>
            <input
              type="text"
              placeholder={t.register_name_ph}
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="label">{t.register_email}</label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="input"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="label">{t.register_password}</label>
            <input
              type="password"
              required
              placeholder={t.register_password_ph}
              className="input"
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="btn-primary w-full justify-center py-3"
            disabled={loading}
          >
            {loading ? t.register_submit_loading : t.register_submit}
          </button>

          <p className="text-center text-[11px] text-white/25">
            {t.register_terms}
          </p>
        </form>

        <p className="mt-5 text-center text-sm text-white/40">
          {t.register_has_account}{" "}
          <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            {t.register_login_link}
          </Link>
        </p>
      </div>
    </div>
  );
}
