"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    router.push("/dashboard");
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
          <h1 className="text-xl font-bold text-white">Создать аккаунт</h1>
          <p className="text-sm text-white/40">Бесплатно — карта не нужна</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Имя</label>
            <input type="text" required placeholder="Иван Петров" className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" required placeholder="you@example.com" className="input" />
          </div>
          <div>
            <label className="label">Пароль</label>
            <input type="password" required placeholder="Минимум 8 символов" className="input" minLength={8} />
          </div>

          <button
            type="submit"
            className="btn-primary w-full justify-center py-3"
            disabled={loading}
          >
            {loading ? "Создаём аккаунт…" : "Создать аккаунт"}
          </button>

          <p className="text-center text-[11px] text-white/25">
            Нажимая кнопку, вы соглашаетесь с условиями использования
          </p>
        </form>

        <p className="mt-5 text-center text-sm text-white/40">
          Уже есть аккаунт?{" "}
          <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}
