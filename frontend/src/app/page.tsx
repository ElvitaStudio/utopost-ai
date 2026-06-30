"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Calendar,
  CheckCircle,
  Globe2,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";

// ─── i18n ─────────────────────────────────────────────────────────────────────

type Lang = "ru" | "en" | "ua";

const translations = {
  ru: {
    // Navbar
    nav_features:  "Возможности",
    nav_pricing:   "Тарифы",
    nav_blog:      "Блог",
    nav_login:     "Войти",
    nav_start:     "Начать бесплатно",

    // Hero
    hero_badge:     "Powered by Claude AI · claude-sonnet-4-6",
    hero_title_1:   "Контент на",
    hero_title_2:   "автопилоте.",
    hero_subtitle:  "Генерируй посты, статьи и описания товаров через AI. Публикуй в 9 платформ по расписанию — без ручного труда.",
    hero_cta_main:  "Начать бесплатно",
    hero_cta_alt:   "Войти в кабинет",
    hero_proof:     "команд",
    hero_proof_pre: "Уже используют",

    // Features section
    feat_label:    "Возможности",
    feat_title:    "Всё для контент-маркетинга",
    feat_sub:      "Один инструмент вместо пяти. AI делает тяжёлую работу.",
    feat_1_title:  "AI-генерация контента",
    feat_1_desc:   "Claude создаёт уникальные посты под каждую платформу с учётом тона, ниши и аудитории.",
    feat_2_title:  "Умное расписание",
    feat_2_desc:   "Автоматический контент-план на 7 дней каждый понедельник. Публикация по расписанию.",
    feat_3_title:  "9 платформ",
    feat_3_desc:   "Telegram, Instagram, X, LinkedIn, WordPress, Shopify, Prom.ua, Rozetka и другие.",
    feat_4_title:  "E-commerce bulk",
    feat_4_desc:   "Загрузи CSV — получи готовые описания товаров для Shopify, Prom.ua или Rozetka.",
    feat_5_title:  "QC-проверка",
    feat_5_desc:   "Автоматическая проверка на плейсхолдеры, дубли и мусор перед каждой публикацией.",
    feat_6_title:  "Аналитика",
    feat_6_desc:   "Статус каждого поста, история публикаций, прогресс генерации и дашборд команды.",

    // How it works
    how_label:    "Как это работает",
    how_title:    "Запуск за 3 шага",
    step_1_title: "Подключи платформы",
    step_1_desc:  "Добавь Telegram-канал, Instagram, X или LinkedIn за 30 секунд.",
    step_2_title: "Настрой проект",
    step_2_desc:  "Укажи нишу, тон и частоту — AI сгенерирует план на неделю вперёд.",
    step_3_title: "Публикуй автоматически",
    step_3_desc:  "Контент выходит по расписанию. Одобряй посты в Telegram или публикуй сразу.",

    // Pricing
    price_label:    "Тарифы",
    price_title:    "Прозрачные цены",
    price_sub:      "14 дней бесплатно на любом плане. Карта не нужна.",
    price_per_mo:   "/мес",
    price_cta:      "Выбрать план",
    price_b2b_hint: "Нужен LinkedIn + X для B2B? →",
    price_b2b_link: "Посмотреть B2B тариф",
    starter_desc:   "Для фрилансеров",
    starter_f1: "3 проекта",          starter_f2: "30 постов / мес",
    starter_f3: "Telegram + Instagram", starter_f4: "Email поддержка",
    pro_desc:   "Для брендов и агентств",
    pro_f1: "10 проектов",            pro_f2: "Безлимит постов",
    pro_f3: "Все 9 платформ",         pro_f4: "E-commerce генератор",
    pro_f5: "Приоритетная поддержка",
    agency_desc: "Для команд",
    agency_f1: "Безлимит проектов",   agency_f2: "Белый лейбл",
    agency_f3: "API доступ",          agency_f4: "SLA 99.9%",

    // CTA section
    cta_badge:    "Начни сегодня бесплатно",
    cta_title_1:  "Автоматизируй контент",
    cta_title_2:  "раз и навсегда",
    cta_sub:      "10 постов в месяц бесплатно. Без карты. Без обязательств.",
    cta_main:     "Создать аккаунт",
    cta_alt:      "Уже есть аккаунт?",

    // Footer
    footer_features: "Возможности",
    footer_pricing:  "Тарифы",
    footer_blog:     "Блог",
    footer_docs:     "Документация",
    footer_support:  "Поддержка",
    footer_copy:     "© 2026 Elvita Studio. Все права защищены.",
    footer_privacy:  "Конфиденциальность",
    footer_terms:    "Условия",
  },

  en: {
    nav_features:  "Features",
    nav_pricing:   "Pricing",
    nav_blog:      "Blog",
    nav_login:     "Sign in",
    nav_start:     "Get started free",

    hero_badge:     "Powered by Claude AI · claude-sonnet-4-6",
    hero_title_1:   "Content on",
    hero_title_2:   "autopilot.",
    hero_subtitle:  "Generate posts, articles and product descriptions with AI. Publish to 9 platforms on schedule — without manual effort.",
    hero_cta_main:  "Get started free",
    hero_cta_alt:   "Sign in",
    hero_proof:     "teams",
    hero_proof_pre: "Already used by",

    feat_label:    "Features",
    feat_title:    "Everything for content marketing",
    feat_sub:      "One tool instead of five. AI does the heavy lifting.",
    feat_1_title:  "AI content generation",
    feat_1_desc:   "Claude creates unique posts for each platform, matching your tone, niche and audience.",
    feat_2_title:  "Smart scheduling",
    feat_2_desc:   "Automatic 7-day content plan every Monday. Publishes on schedule.",
    feat_3_title:  "9 platforms",
    feat_3_desc:   "Telegram, Instagram, X, LinkedIn, WordPress, Shopify, Prom.ua, Rozetka and more.",
    feat_4_title:  "E-commerce bulk",
    feat_4_desc:   "Upload a CSV — get ready product descriptions for Shopify, Prom.ua or Rozetka.",
    feat_5_title:  "QC checks",
    feat_5_desc:   "Automatic checks for placeholders, duplicates and garbage before every publish.",
    feat_6_title:  "Analytics",
    feat_6_desc:   "Post status, publish history, generation progress and team dashboard.",

    how_label:    "How it works",
    how_title:    "Launch in 3 steps",
    step_1_title: "Connect platforms",
    step_1_desc:  "Add a Telegram channel, Instagram, X or LinkedIn in 30 seconds.",
    step_2_title: "Configure your project",
    step_2_desc:  "Set your niche, tone and frequency — AI generates a week-long plan.",
    step_3_title: "Publish automatically",
    step_3_desc:  "Content goes out on schedule. Approve posts in Telegram or publish immediately.",

    price_label:    "Pricing",
    price_title:    "Transparent pricing",
    price_sub:      "14-day free trial on any plan. No card required.",
    price_per_mo:   "/mo",
    price_cta:      "Choose plan",
    price_b2b_hint: "Need LinkedIn + X for B2B? →",
    price_b2b_link: "See B2B plan",
    starter_desc:   "For freelancers",
    starter_f1: "3 projects",        starter_f2: "30 posts / mo",
    starter_f3: "Telegram + Instagram", starter_f4: "Email support",
    pro_desc:   "For brands & agencies",
    pro_f1: "10 projects",           pro_f2: "Unlimited posts",
    pro_f3: "All 9 platforms",       pro_f4: "E-commerce generator",
    pro_f5: "Priority support",
    agency_desc: "For teams",
    agency_f1: "Unlimited projects", agency_f2: "White label",
    agency_f3: "API access",         agency_f4: "SLA 99.9%",

    cta_badge:    "Start free today",
    cta_title_1:  "Automate your content",
    cta_title_2:  "once and for all",
    cta_sub:      "10 posts per month free. No card. No commitment.",
    cta_main:     "Create account",
    cta_alt:      "Already have an account?",

    footer_features: "Features",
    footer_pricing:  "Pricing",
    footer_blog:     "Blog",
    footer_docs:     "Docs",
    footer_support:  "Support",
    footer_copy:     "© 2026 Elvita Studio. All rights reserved.",
    footer_privacy:  "Privacy",
    footer_terms:    "Terms",
  },

  ua: {
    nav_features:  "Можливості",
    nav_pricing:   "Тарифи",
    nav_blog:      "Блог",
    nav_login:     "Увійти",
    nav_start:     "Почати безкоштовно",

    hero_badge:     "Powered by Claude AI · claude-sonnet-4-6",
    hero_title_1:   "Контент на",
    hero_title_2:   "автопілоті.",
    hero_subtitle:  "Генеруй пости, статті та описи товарів через AI. Публікуй у 9 платформ за розкладом — без ручної праці.",
    hero_cta_main:  "Почати безкоштовно",
    hero_cta_alt:   "Увійти до кабінету",
    hero_proof:     "команд",
    hero_proof_pre: "Вже використовують",

    feat_label:    "Можливості",
    feat_title:    "Все для контент-маркетингу",
    feat_sub:      "Один інструмент замість п'яти. AI робить важку роботу.",
    feat_1_title:  "AI-генерація контенту",
    feat_1_desc:   "Claude створює унікальні пости для кожної платформи з урахуванням тону, ніші та аудиторії.",
    feat_2_title:  "Розумний розклад",
    feat_2_desc:   "Автоматичний контент-план на 7 днів щопонеділка. Публікація за розкладом.",
    feat_3_title:  "9 платформ",
    feat_3_desc:   "Telegram, Instagram, X, LinkedIn, WordPress, Shopify, Prom.ua, Rozetka та інші.",
    feat_4_title:  "E-commerce bulk",
    feat_4_desc:   "Завантаж CSV — отримай готові описи товарів для Shopify, Prom.ua або Rozetka.",
    feat_5_title:  "QC-перевірка",
    feat_5_desc:   "Автоматична перевірка на плейсхолдери, дублі та сміття перед кожною публікацією.",
    feat_6_title:  "Аналітика",
    feat_6_desc:   "Статус кожного поста, історія публікацій, прогрес генерації та дашборд команди.",

    how_label:    "Як це працює",
    how_title:    "Запуск за 3 кроки",
    step_1_title: "Підключи платформи",
    step_1_desc:  "Додай Telegram-канал, Instagram, X або LinkedIn за 30 секунд.",
    step_2_title: "Налаштуй проєкт",
    step_2_desc:  "Вкажи нішу, тон і частоту — AI згенерує план на тиждень наперед.",
    step_3_title: "Публікуй автоматично",
    step_3_desc:  "Контент виходить за розкладом. Схвалюй пости в Telegram або публікуй одразу.",

    price_label:    "Тарифи",
    price_title:    "Прозорі ціни",
    price_sub:      "14 днів безкоштовно на будь-якому плані. Картка не потрібна.",
    price_per_mo:   "/міс",
    price_cta:      "Обрати план",
    price_b2b_hint: "Потрібен LinkedIn + X для B2B? →",
    price_b2b_link: "Переглянути B2B тариф",
    starter_desc:   "Для фрилансерів",
    starter_f1: "3 проєкти",          starter_f2: "30 постів / міс",
    starter_f3: "Telegram + Instagram", starter_f4: "Email підтримка",
    pro_desc:   "Для брендів та агенцій",
    pro_f1: "10 проєктів",            pro_f2: "Безліміт постів",
    pro_f3: "Всі 9 платформ",         pro_f4: "E-commerce генератор",
    pro_f5: "Пріоритетна підтримка",
    agency_desc: "Для команд",
    agency_f1: "Безліміт проєктів",   agency_f2: "White label",
    agency_f3: "API доступ",          agency_f4: "SLA 99.9%",

    cta_badge:    "Почни сьогодні безкоштовно",
    cta_title_1:  "Автоматизуй контент",
    cta_title_2:  "раз і назавжди",
    cta_sub:      "10 постів на місяць безкоштовно. Без картки. Без зобов'язань.",
    cta_main:     "Створити акаунт",
    cta_alt:      "Вже є акаунт?",

    footer_features: "Можливості",
    footer_pricing:  "Тарифи",
    footer_blog:     "Блог",
    footer_docs:     "Документація",
    footer_support:  "Підтримка",
    footer_copy:     "© 2026 Elvita Studio. Всі права захищені.",
    footer_privacy:  "Конфіденційність",
    footer_terms:    "Умови",
  },
} as const;

// ─── Static icon/color data (language-independent) ────────────────────────────

import {
  BarChart3 as _BarChart3,
  Bot as _Bot,
  Calendar as _Calendar,
  Globe2 as _Globe2,
  Package as _Package,
  ShieldCheck as _ShieldCheck,
} from "lucide-react";

const FEATURE_META = [
  { icon: Bot,        color: "from-violet-500/20 to-violet-500/0", accent: "text-violet-400", tk: ["feat_1_title", "feat_1_desc"] as const },
  { icon: Calendar,   color: "from-blue-500/20 to-blue-500/0",     accent: "text-blue-400",   tk: ["feat_2_title", "feat_2_desc"] as const },
  { icon: Globe2,     color: "from-cyan-500/20 to-cyan-500/0",     accent: "text-cyan-400",   tk: ["feat_3_title", "feat_3_desc"] as const },
  { icon: Package,    color: "from-emerald-500/20 to-emerald-500/0", accent: "text-emerald-400", tk: ["feat_4_title", "feat_4_desc"] as const },
  { icon: ShieldCheck,color: "from-amber-500/20 to-amber-500/0",   accent: "text-amber-400",  tk: ["feat_5_title", "feat_5_desc"] as const },
  { icon: BarChart3,  color: "from-rose-500/20 to-rose-500/0",     accent: "text-rose-400",   tk: ["feat_6_title", "feat_6_desc"] as const },
];

const STEP_META = [
  { n: "01", icon: Zap,      tk: ["step_1_title", "step_1_desc"] as const },
  { n: "02", icon: Sparkles, tk: ["step_2_title", "step_2_desc"] as const },
  { n: "03", icon: Globe2,   tk: ["step_3_title", "step_3_desc"] as const },
];

const AVATARS = ["🧑‍💻", "👩‍🎨", "🧑‍🚀", "👩‍💼", "🧑‍🎤", "👩‍🔬"];

const LANG_LABELS: Record<Lang, string> = { ru: "RU", en: "EN", ua: "UA" };

// ─── Component ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>("ru");
  const t = translations[lang];

  // Pricing rows built from translation keys
  const PRICING = [
    {
      name: "Starter", price: "$19", highlight: false,
      desc: t.starter_desc,
      features: [t.starter_f1, t.starter_f2, t.starter_f3, t.starter_f4],
    },
    {
      name: "Pro", price: "$49", highlight: true,
      desc: t.pro_desc,
      features: [t.pro_f1, t.pro_f2, t.pro_f3, t.pro_f4, t.pro_f5],
    },
    {
      name: "Agency", price: "$129", highlight: false,
      desc: t.agency_desc,
      features: [t.agency_f1, t.agency_f2, t.agency_f3, t.agency_f4],
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "#0a0a0f", color: "#fff" }}>

      {/* ── Grid background ── */}
      <div className="pointer-events-none fixed inset-0 grid-bg" />

      {/* ════════════════════════════════════════
          NAVBAR
      ════════════════════════════════════════ */}
      <nav className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-6 md:px-10"
        style={{ background: "rgba(10,10,15,.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,.06)" }}>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "linear-gradient(135deg,#7c3aed,#2563eb)" }}>
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="text-[15px] font-bold tracking-tight">AutoPost AI</span>
        </Link>

        {/* Nav links */}
        <div className="hidden items-center gap-7 md:flex">
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="group relative text-sm font-medium text-white/80 transition-all hover:text-white hover:[text-shadow:0_0_12px_rgba(124,58,237,.6)]"
          >
            {t.nav_features}
            <span className="absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-violet-400 to-blue-400 transition-all duration-300 group-hover:w-full" />
          </a>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="group relative text-sm font-medium text-white/80 transition-all hover:text-white hover:[text-shadow:0_0_12px_rgba(124,58,237,.6)]"
          >
            {t.nav_pricing}
            <span className="absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-violet-400 to-blue-400 transition-all duration-300 group-hover:w-full" />
          </a>
          <span
            title="скоро"
            className="cursor-not-allowed text-sm font-medium text-white/30"
          >
            {t.nav_blog}
          </span>
        </div>

        {/* Right side: lang switcher + auth buttons */}
        <div className="flex items-center gap-2">

          {/* Language switcher */}
          <div className="mr-1 flex items-center rounded-xl p-0.5" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.08)" }}>
            {(["ru", "en", "ua"] as Lang[]).map((l) => (
              <button
                key={l}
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

          <Link href="/login"
            className="hidden items-center rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-white/70 transition-all hover:border-white/25 hover:text-white sm:inline-flex">
            {t.nav_login}
          </Link>
        </div>
      </nav>

      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 pt-16 text-center">

        {/* Glow blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="blob absolute left-1/4 top-1/3 h-[520px] w-[520px] rounded-full opacity-25"
            style={{ background: "radial-gradient(circle,#7c3aed 0%,transparent 70%)", filter: "blur(60px)" }} />
          <div className="blob-2 absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full opacity-20"
            style={{ background: "radial-gradient(circle,#2563eb 0%,transparent 70%)", filter: "blur(80px)" }} />
          <div className="blob absolute bottom-1/4 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full opacity-15"
            style={{ background: "radial-gradient(circle,#06b6d4 0%,transparent 70%)", filter: "blur(70px)" }} />
        </div>

        <div className="relative z-10 max-w-4xl">
          {/* Badge */}
          <div className="anim-fade-up mb-8 inline-flex items-center gap-2 rounded-full border border-violet-500/30 px-4 py-1.5 text-xs font-semibold"
            style={{ background: "rgba(124,58,237,.12)", color: "#a78bfa" }}>
            <Sparkles className="h-3 w-3" />
            {t.hero_badge}
          </div>

          {/* Heading */}
          <h1 className="anim-fade-up delay-1 text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            {t.hero_title_1}{" "}
            <span className="shimmer-text">{t.hero_title_2}</span>
          </h1>

          <p className="anim-fade-up delay-2 mx-auto mt-6 max-w-xl text-lg leading-relaxed"
            style={{ color: "rgba(255,255,255,.5)" }}>
            {t.hero_subtitle}
          </p>

          {/* CTAs */}
          <div className="anim-fade-up delay-3 mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/register"
              className="btn-glow inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-base font-bold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: "linear-gradient(135deg,#7c3aed,#2563eb,#06b6d4)", backgroundSize: "200%" }}>
              {t.hero_cta_main}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login"
              className="inline-flex items-center gap-2 rounded-xl border px-7 py-3.5 text-base font-semibold transition-all hover:border-white/25 hover:bg-white/5"
              style={{ borderColor: "rgba(255,255,255,.12)", color: "rgba(255,255,255,.7)" }}>
              {t.hero_cta_alt}
            </Link>
          </div>

          {/* Social proof */}
          <div className="anim-fade-up delay-4 mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <div className="flex -space-x-2">
              {AVATARS.map((a, i) => (
                <div key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 text-base"
                  style={{ borderColor: "#0a0a0f", background: "rgba(255,255,255,.08)" }}>
                  {a}
                </div>
              ))}
            </div>
            <div className="flex flex-col items-center gap-0.5 sm:items-start">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs" style={{ color: "rgba(255,255,255,.4)" }}>
                {t.hero_proof_pre}{" "}
                <span className="font-semibold text-white">500+</span>{" "}
                {t.hero_proof}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
          style={{ background: "linear-gradient(to bottom, transparent, #0a0a0f)" }} />
      </section>

      {/* ════════════════════════════════════════
          FEATURES
      ════════════════════════════════════════ */}
      <section id="features" className="relative scroll-mt-16 px-6 py-24 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "#7c3aed" }}>
              {t.feat_label}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.feat_title}</h2>
            <p className="mt-3 text-base" style={{ color: "rgba(255,255,255,.4)" }}>{t.feat_sub}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_META.map(({ icon: Icon, color, accent, tk }, i) => (
              <div key={i}
                className={`glass glass-hover anim-fade-up delay-${(i % 6) + 1} rounded-2xl p-6`}>
                <div className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-b ${color}`}>
                  <Icon className={`h-5 w-5 ${accent}`} />
                </div>
                <h3 className="mb-2 font-bold text-white">{t[tk[0]]}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,.45)" }}>
                  {t[tk[1]]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════ */}
      <section className="px-6 py-24 md:px-10" style={{ borderTop: "1px solid rgba(255,255,255,.05)" }}>
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "#06b6d4" }}>
              {t.how_label}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.how_title}</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEP_META.map(({ n, icon: Icon, tk }, i) => (
              <div key={n} className="relative">
                {i < STEP_META.length - 1 && (
                  <div className="absolute left-full top-10 hidden w-6 md:block"
                    style={{ height: "1px", background: "linear-gradient(90deg,rgba(124,58,237,.4),transparent)" }} />
                )}
                <div className="glass glass-hover rounded-2xl p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="text-4xl font-extrabold"
                      style={{ color: "rgba(255,255,255,.06)", letterSpacing: "-2px" }}>{n}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{ background: "linear-gradient(135deg,rgba(124,58,237,.25),rgba(37,99,235,.25))", border: "1px solid rgba(124,58,237,.3)" }}>
                      <Icon className="h-4 w-4 text-violet-400" />
                    </div>
                  </div>
                  <h3 className="mb-2 font-bold text-white">{t[tk[0]]}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,.45)" }}>{t[tk[1]]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          PRICING PREVIEW
      ════════════════════════════════════════ */}
      <section id="pricing" className="scroll-mt-16 px-6 py-24 md:px-10" style={{ borderTop: "1px solid rgba(255,255,255,.05)" }}>
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "#2563eb" }}>
              {t.price_label}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.price_title}</h2>
            <p className="mt-3 text-base" style={{ color: "rgba(255,255,255,.4)" }}>{t.price_sub}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {PRICING.map(({ name, price, desc, features, highlight }) => (
              <div key={name}
                className={`${highlight ? "gradient-border" : ""} glass glass-hover flex flex-col gap-5 rounded-2xl p-6`}
                style={highlight ? { background: "rgba(124,58,237,.08)" } : {}}>
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: highlight ? "#a78bfa" : "rgba(255,255,255,.4)" }}>
                    {name}
                  </p>
                  <p className="text-3xl font-extrabold text-white">
                    {price}
                    <span className="text-sm font-normal" style={{ color: "rgba(255,255,255,.4)" }}>{t.price_per_mo}</span>
                  </p>
                  <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,.35)" }}>{desc}</p>
                </div>

                <ul className="flex-1 space-y-2">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm" style={{ color: "rgba(255,255,255,.6)" }}>
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: highlight ? "#a78bfa" : "#34d399" }} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href="/dashboard/billing"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                  style={highlight
                    ? { background: "linear-gradient(135deg,#7c3aed,#2563eb)", color: "#fff" }
                    : { background: "rgba(255,255,255,.07)", color: "rgba(255,255,255,.8)", border: "1px solid rgba(255,255,255,.1)" }}>
                  {t.price_cta}
                  {highlight && <ArrowRight className="h-3.5 w-3.5" />}
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs" style={{ color: "rgba(255,255,255,.25)" }}>
            {t.price_b2b_hint}{" "}
            <Link href="/dashboard/billing" className="underline underline-offset-2 transition-colors hover:text-white/60">
              {t.price_b2b_link}
            </Link>
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CTA SECTION
      ════════════════════════════════════════ */}
      <section className="px-6 py-24 md:px-10" style={{ borderTop: "1px solid rgba(255,255,255,.05)" }}>
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl p-12 text-center"
          style={{ background: "linear-gradient(135deg,rgba(124,58,237,.18),rgba(37,99,235,.15),rgba(6,182,212,.12))", border: "1px solid rgba(124,58,237,.25)" }}>

          {/* Inner glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30"
              style={{ background: "radial-gradient(circle,#7c3aed,transparent)", filter: "blur(50px)" }} />
          </div>

          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/25 px-4 py-1.5 text-xs font-semibold"
              style={{ background: "rgba(124,58,237,.12)", color: "#a78bfa" }}>
              <Zap className="h-3 w-3" />
              {t.cta_badge}
            </div>

            <h2 className="mb-4 text-3xl font-extrabold sm:text-4xl">
              {t.cta_title_1}
              <br />
              <span className="shimmer-text">{t.cta_title_2}</span>
            </h2>

            <p className="mb-8 text-base" style={{ color: "rgba(255,255,255,.5)" }}>
              {t.cta_sub}
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link href="/register"
                className="btn-glow inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-bold text-white transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg,#7c3aed,#2563eb,#06b6d4)" }}>
                {t.cta_main}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login"
                className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-medium transition-all hover:bg-white/5"
                style={{ color: "rgba(255,255,255,.5)", border: "1px solid rgba(255,255,255,.1)" }}>
                {t.cta_alt}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════ */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
          <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">

            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ background: "linear-gradient(135deg,#7c3aed,#2563eb)" }}>
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-bold">AutoPost AI</span>
            </div>

            {/* Links */}
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
              {([
                [t.footer_features, "#"],
                [t.footer_pricing,  "/dashboard/billing"],
                [t.footer_blog,     "#"],
                [t.footer_docs,     "#"],
                [t.footer_support,  "#"],
              ] as [string, string][]).map(([label, href]) => (
                <Link key={label} href={href}
                  className="text-xs transition-colors hover:text-white"
                  style={{ color: "rgba(255,255,255,.35)" }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t pt-8 md:flex-row"
            style={{ borderColor: "rgba(255,255,255,.06)" }}>
            <p className="text-xs" style={{ color: "rgba(255,255,255,.2)" }}>
              {t.footer_copy}
            </p>
            <div className="flex gap-4">
              {([t.footer_privacy, t.footer_terms] as string[]).map((l) => (
                <a key={l} href="#"
                  className="text-xs transition-colors hover:text-white/60"
                  style={{ color: "rgba(255,255,255,.2)" }}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
