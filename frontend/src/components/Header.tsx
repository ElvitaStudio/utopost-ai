"use client";

import { Bell, Search } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/5 bg-surface-900/80 px-6 backdrop-blur-md">
      <div>
        <h1 className="text-[15px] font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-white/40 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <LanguageSwitcher />
        <button className="btn-ghost h-9 w-9 justify-center p-0">
          <Search className="h-4 w-4" />
        </button>
        <button className="btn-ghost relative h-9 w-9 justify-center p-0">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-500" />
        </button>
        <div className="h-7 w-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 ml-1" />
      </div>
    </header>
  );
}
