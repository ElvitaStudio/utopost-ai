import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive?: boolean };
  accent?: boolean;
}

export function StatCard({ label, value, icon: Icon, trend, accent }: StatCardProps) {
  return (
    <div className={cn("card flex flex-col gap-4", accent && "border-brand-500/30 bg-brand-500/5")}>
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-white/50">{label}</p>
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            accent ? "bg-brand-500/20 text-brand-400" : "bg-surface-700 text-white/50"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight text-white">{value}</p>
        {trend && (
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              trend.positive ? "text-emerald-400" : "text-rose-400"
            )}
          >
            {trend.positive ? "↑" : "↓"} {trend.value}
          </p>
        )}
      </div>
    </div>
  );
}
