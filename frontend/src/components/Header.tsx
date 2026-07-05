"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Search, User } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { api, clearSession, getStoredUser } from "@/lib/api";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [initials, setInitials] = useState<string>("U");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      setEmail(stored.email);
      setInitials(stored.email[0].toUpperCase());
    } else {
      api.auth.me().then((user) => {
        setEmail(user.email);
        setInitials(user.email[0].toUpperCase());
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleLogout() {
    clearSession();
    router.push("/");
  }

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

        {/* User avatar + dropdown */}
        <div className="relative ml-1" ref={dropdownRef}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white hover:opacity-90 transition-opacity"
            title={email}
          >
            {initials}
          </button>

          {open && (
            <div className="absolute right-0 top-9 z-30 w-56 rounded-xl border border-white/10 bg-surface-800 shadow-xl">
              {/* User info */}
              <div className="px-4 py-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{email}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">AutoPost AI</p>
                  </div>
                </div>
              </div>

              {/* Profile link */}
              <div className="p-1">
                <button
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/60 hover:bg-white/5 hover:text-white transition-colors"
                  onClick={() => { setOpen(false); }}
                >
                  <User className="h-3.5 w-3.5" />
                  Профиль
                </button>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Выйти
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
