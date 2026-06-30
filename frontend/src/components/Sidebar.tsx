"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { shellTranslations } from "@/lib/i18n";

const NAV_ITEMS = [
  { href: "/dashboard", tk: "nav_overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/projects", tk: "nav_projects", icon: FolderKanban, exact: false },
  { href: "/dashboard/ecom", tk: "nav_ecom", icon: ShoppingBag, exact: false },
  { href: "/dashboard/billing", tk: "nav_billing", icon: CreditCard, exact: false },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const t = shellTranslations[lang];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-surface-800 border-r border-white/5">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 px-5 border-b border-white/5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-[15px] font-semibold tracking-tight">AutoPost AI</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 px-3 py-4">
        {NAV_ITEMS.map(({ href, tk, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-white/50 hover:bg-surface-700 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {t[tk]}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/5 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-surface-700/50 px-3 py-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-brand-400">
            <Bot className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white/80">{t.plan_free}</p>
            <p className="truncate text-[11px] text-white/40">{t.plan_usage}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
