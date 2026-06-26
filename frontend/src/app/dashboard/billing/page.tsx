"use client"
import { Check, Linkedin, Twitter, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "$19",
    period: "/мес",
    desc: "Для фрилансеров и малого бизнеса",
    highlight: false,
    badge: null,
    features: [
      "3 проекта",
      "30 постов / месяц",
      "Telegram + Instagram",
      "Базовая аналитика",
      "Email поддержка",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$49",
    period: "/мес",
    desc: "Для активных брендов и агентств",
    highlight: true,
    badge: "Популярный",
    features: [
      "10 проектов",
      "Безлимит постов",
      "Все платформы",
      "E-commerce генератор",
      "Режим согласования",
      "WordPress + Shopify",
      "Приоритетная поддержка",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    price: "$129",
    period: "/мес",
    desc: "Для команд и digital-агентств",
    highlight: false,
    badge: null,
    features: [
      "Безлимит проектов",
      "Белый лейбл",
      "Мультиаккаунт",
      "API доступ",
      "Менеджер аккаунта",
      "SLA 99.9%",
    ],
  },
  {
    id: "b2b",
    name: "B2B LinkedIn & X",
    price: "$149",
    period: "/мес",
    desc: "LinkedIn + X для B2B контент-маркетинга",
    highlight: false,
    badge: "B2B",
    features: [
      "LinkedIn + X (Twitter) только",
      "60 постов / месяц",
      "Безлимит Thought Leadership статей",
      "LinkedIn Article Publisher",
      "X Thread Generator (3-7 твитов)",
      "B2B AI-промпты и тоны",
      "Расширенная аналитика",
      "Приоритетная поддержка",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "По запросу",
    period: "",
    desc: "Кастомная интеграция под бизнес",
    highlight: false,
    badge: null,
    features: [
      "On-premise развёртывание",
      "Кастомные AI-модели",
      "SSO / SAML",
      "Выделенная поддержка 24/7",
      "NDA и безопасность данных",
    ],
  },
];

export default function BillingPage() {
  return (
    <>
      <Header title="Тарифы" subtitle="Выбери план под свои задачи" />

      <div className="p-6 space-y-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-white">Простые и прозрачные цены</h2>
          <p className="mt-2 text-sm text-white/40">
            Все планы включают 14-дневный пробный период. Отмена в любое время.
          </p>
        </div>

        {/* Plans grid — 2 cols on md, 3 on lg, scrollable on xl with 5 plans */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "card flex flex-col gap-5 relative",
                plan.highlight && "border-brand-500/50 bg-brand-500/5",
                plan.id === "b2b" && "border-blue-500/30 bg-blue-500/5"
              )}
            >
              {/* Badge */}
              {(plan.highlight || plan.badge) && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className={cn(
                    "rounded-full px-3 py-0.5 text-xs font-bold text-white",
                    plan.highlight ? "bg-brand-500" : "bg-blue-600"
                  )}>
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Icon + name */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-lg shrink-0",
                    plan.highlight
                      ? "bg-brand-500 text-white"
                      : plan.id === "b2b"
                      ? "bg-blue-600 text-white"
                      : "bg-surface-600 text-white/50"
                  )}>
                    {plan.id === "b2b" ? (
                      <Linkedin className="h-3.5 w-3.5" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <h3 className="font-bold text-white text-sm leading-tight">{plan.name}</h3>
                </div>
                <p className="text-xs text-white/40">{plan.desc}</p>
              </div>

              {/* Price */}
              <div>
                <p className="text-2xl font-bold text-white">
                  {plan.price}
                  <span className="text-sm font-normal text-white/40">{plan.period}</span>
                </p>
              </div>

              {/* B2B platform pills */}
              {plan.id === "b2b" && (
                <div className="flex gap-1.5">
                  <span className="badge bg-blue-500/15 text-blue-400">
                    <Linkedin className="mr-1 h-3 w-3" />LinkedIn
                  </span>
                  <span className="badge bg-slate-500/15 text-slate-300">
                    <Twitter className="mr-1 h-3 w-3" />X
                  </span>
                </div>
              )}

              {/* Features */}
              <ul className="flex-1 space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-white/60">
                    <Check className={cn(
                      "h-3.5 w-3.5 shrink-0 mt-0.5",
                      plan.highlight
                        ? "text-brand-400"
                        : plan.id === "b2b"
                        ? "text-blue-400"
                        : "text-emerald-400"
                    )} />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                className={cn(
                  "w-full justify-center py-2.5 text-sm",
                  plan.highlight
                    ? "btn-primary"
                    : plan.id === "b2b"
                    ? "inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition-all hover:bg-blue-700 active:scale-95"
                    : "btn-secondary"
                )}
                onClick={() => alert("Stripe интеграция — Phase 5")}
              >
                {plan.id === "enterprise" ? "Связаться с нами" : "Выбрать план"}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="card max-w-xl mx-auto space-y-4">
          <h3 className="font-semibold text-white">Часто задаваемые вопросы</h3>
          {[
            ["Можно ли отменить подписку?", "Да, в любое время без штрафов. Доступ сохраняется до конца оплаченного периода."],
            ["Что считается постом?", "Каждый сгенерированный и опубликованный материал на любой платформе."],
            ["Есть ли бесплатный план?", "Да — 10 постов в месяц бесплатно, карта не нужна."],
          ].map(([q, a]) => (
            <div key={q}>
              <p className="text-sm font-medium text-white/80">{q}</p>
              <p className="text-sm text-white/40 mt-1">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
