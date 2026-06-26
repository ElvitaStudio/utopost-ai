import Link from "next/link";
import { ArrowRight, CheckCircle2, Zap, Bot, BarChart3, Globe2 } from "lucide-react";

const FEATURES = [
  { icon: Bot, title: "AI-генерация контента", desc: "Claude создаёт уникальные посты под каждую платформу с учётом тона и ниши." },
  { icon: BarChart3, title: "Контент-план на 7 дней", desc: "Автоматический недельный план каждый понедельник. Регенерация по клику." },
  { icon: Globe2, title: "Мульти-платформенность", desc: "Telegram, Instagram, WordPress, Shopify, Prom.ua, Rozetka — из одного кабинета." },
  { icon: CheckCircle2, title: "Режим согласования", desc: "Превью в Telegram с кнопками ✅ / ✏️ / ❌ перед публикацией." },
];

const STATS = [
  { value: "2.4×", label: "рост охвата" },
  { value: "8 ч", label: "экономия в неделю" },
  { value: "4.8★", label: "рейтинг пользователей" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-900 text-white">
      {/* Nav */}
      <nav className="border-b border-white/5 bg-surface-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold">AutoPost AI</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost text-sm">Войти</Link>
            <Link href="/register" className="btn-primary text-sm">Начать бесплатно</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden py-28 px-6">
        {/* Glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-400">
            <Zap className="h-3 w-3" />
            Powered by Claude AI
          </span>

          <h1 className="text-5xl font-bold leading-[1.15] tracking-tight sm:text-6xl">
            Автоматизируй контент{" "}
            <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
              с помощью AI
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-white/50 max-w-xl mx-auto">
            Генерируй посты, публикуй по расписанию и управляй всеми платформами в одном окне.
            Без ручного труда — только результат.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/register" className="btn-primary px-6 py-3 text-base">
              Начать бесплатно
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="btn-secondary px-6 py-3 text-base">
              Войти в кабинет
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 flex items-center justify-center gap-12">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-white/40 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-bold mb-3">Всё что нужно для контент-маркетинга</h2>
          <p className="text-center text-white/40 mb-12 max-w-xl mx-auto">
            Один инструмент вместо пяти. AI делает тяжёлую работу, вы принимаете решения.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:border-brand-500/20 transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-white mb-1.5">{title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-3xl font-bold mb-4">Начни за 2 минуты</h2>
          <p className="text-white/40 mb-8">Бесплатный план — 10 постов в месяц. Карта не нужна.</p>
          <Link href="/register" className="btn-primary px-8 py-3.5 text-base">
            Создать аккаунт бесплатно
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-xs text-white/20">
        © {new Date().getFullYear()} AutoPost AI. Все права защищены.
      </footer>
    </div>
  );
}
