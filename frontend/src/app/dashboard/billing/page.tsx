"use client"
import { Check, Linkedin, Twitter, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { shellTranslations } from "@/lib/i18n";

export default function BillingPage() {
  const { lang } = useLanguage();
  const t = shellTranslations[lang];

  const PLANS = [
    {
      id: "starter",
      name: "Starter",
      price: "$19",
      period: t.bill_period,
      desc: t.bill_starter_desc,
      highlight: false,
      badge: null as string | null,
      features: [t.bill_starter_f1, t.bill_starter_f2, t.bill_starter_f3, t.bill_starter_f4, t.bill_starter_f5],
    },
    {
      id: "pro",
      name: "Pro",
      price: "$49",
      period: t.bill_period,
      desc: t.bill_pro_desc,
      highlight: true,
      badge: t.bill_pro_badge as string | null,
      features: [t.bill_pro_f1, t.bill_pro_f2, t.bill_pro_f3, t.bill_pro_f4, t.bill_pro_f5, t.bill_pro_f6, t.bill_pro_f7],
    },
    {
      id: "agency",
      name: "Agency",
      price: "$129",
      period: t.bill_period,
      desc: t.bill_agency_desc,
      highlight: false,
      badge: null as string | null,
      features: [t.bill_agency_f1, t.bill_agency_f2, t.bill_agency_f3, t.bill_agency_f4, t.bill_agency_f5, t.bill_agency_f6],
    },
    {
      id: "b2b",
      name: "B2B LinkedIn & X",
      price: "$149",
      period: t.bill_period,
      desc: t.bill_b2b_desc,
      highlight: false,
      badge: t.bill_b2b_badge as string | null,
      features: [
        t.bill_b2b_f1, t.bill_b2b_f2, t.bill_b2b_f3, t.bill_b2b_f4,
        t.bill_b2b_f5, t.bill_b2b_f6, t.bill_b2b_f7, t.bill_b2b_f8,
      ],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: t.bill_enterprise_price,
      period: "",
      desc: t.bill_enterprise_desc,
      highlight: false,
      badge: null as string | null,
      features: [
        t.bill_enterprise_f1, t.bill_enterprise_f2, t.bill_enterprise_f3,
        t.bill_enterprise_f4, t.bill_enterprise_f5,
      ],
    },
  ];

  const FAQ = [
    [t.bill_faq_1_q, t.bill_faq_1_a],
    [t.bill_faq_2_q, t.bill_faq_2_a],
    [t.bill_faq_3_q, t.bill_faq_3_a],
  ];

  return (
    <>
      <Header title={t.bill_title} subtitle={t.bill_subtitle} />

      <div className="p-6 space-y-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-white">{t.bill_heading}</h2>
          <p className="mt-2 text-sm text-white/40">
            {t.bill_subheading}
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
                onClick={() => alert("Stripe — Phase 5")}
              >
                {plan.id === "enterprise" ? t.bill_cta_enterprise : t.bill_cta}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="card max-w-xl mx-auto space-y-4">
          <h3 className="font-semibold text-white">{t.bill_faq_title}</h3>
          {FAQ.map(([q, a]) => (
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
