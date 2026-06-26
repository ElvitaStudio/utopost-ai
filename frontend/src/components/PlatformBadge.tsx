import { cn } from "@/lib/utils";
import type { PlatformType } from "@/lib/api";

const PLATFORM_CONFIG: Record<PlatformType, { label: string; color: string }> = {
  telegram: { label: "Telegram", color: "bg-sky-500/15 text-sky-400" },
  instagram: { label: "Instagram", color: "bg-pink-500/15 text-pink-400" },
  twitter:   { label: "Twitter/X", color: "bg-slate-500/15 text-slate-300" },
  linkedin:  { label: "LinkedIn",  color: "bg-blue-500/15 text-blue-400" },
};

interface PlatformBadgeProps {
  type: PlatformType;
  className?: string;
}

export function PlatformBadge({ type, className }: PlatformBadgeProps) {
  const cfg = PLATFORM_CONFIG[type] ?? { label: type, color: "bg-surface-600 text-white/60" };
  return (
    <span className={cn("badge", cfg.color, className)}>
      {cfg.label}
    </span>
  );
}
