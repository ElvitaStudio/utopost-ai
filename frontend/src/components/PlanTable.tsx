"use client";

import { useMemo } from "react";
import { AlertCircle } from "lucide-react";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import { PlatformBadge } from "@/components/PlatformBadge";
import type { Post, PostStatus, PlatformType } from "@/lib/api";

const STATUS_LABEL: Record<PostStatus, string> = {
  draft:            "Черновик",
  pending_approval: "На апруве",
  approved:         "Одобрен",
  rejected:         "Отклонён",
  published:        "Опубликован",
  failed:           "Ошибка",
};

const STATUS_DOT: Record<PostStatus, string> = {
  draft:            "bg-slate-500",
  pending_approval: "bg-amber-400",
  approved:         "bg-emerald-400",
  rejected:         "bg-rose-500",
  published:        "bg-brand-400",
  failed:           "bg-rose-500",
};

interface PlanTableProps {
  posts: Post[];
  platformMap?: Record<number, PlatformType>;
}

const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function PlanTable({ posts, platformMap = {} }: PlanTableProps) {
  // Group by day-of-week bucket (0=Mon..6=Sun)
  const grouped = useMemo(() => {
    const map: Record<number, Post[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    for (const p of posts) {
      const d = (new Date(p.scheduled_at).getDay() + 6) % 7; // JS: 0=Sun
      map[d].push(p);
    }
    return map;
  }, [posts]);

  if (posts.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 py-16 text-center">
        <AlertCircle className="h-8 w-8 text-white/20" />
        <p className="text-sm text-white/40">Постов в плане нет. Нажмите «Регенерировать».</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/5">
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="border-b border-white/5 bg-surface-800">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/30 w-20">
              День
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/30">
              Пост
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/30 w-32">
              Платформа
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/30 w-36">
              Время
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/30 w-32">
              Статус
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 bg-surface-800/50">
          {DAYS.map((day, i) => {
            const dayPosts = grouped[i];
            if (dayPosts.length === 0) {
              return (
                <tr key={i} className="text-white/20">
                  <td className="px-4 py-3 text-sm font-medium">{day}</td>
                  <td colSpan={4} className="px-4 py-3 text-sm italic">— нет постов —</td>
                </tr>
              );
            }
            return dayPosts.map((post, idx) => (
              <tr key={post.id} className="hover:bg-surface-700/30 transition-colors">
                <td className="px-4 py-3 text-sm font-semibold text-white/60">
                  {idx === 0 ? day : ""}
                </td>
                <td className="px-4 py-3">
                  <p className="line-clamp-2 text-sm text-white/80">{post.text}</p>
                </td>
                <td className="px-4 py-3">
                  {platformMap[post.platform_id] ? (
                    <PlatformBadge type={platformMap[post.platform_id]} />
                  ) : (
                    <span className="text-xs text-white/30">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-white/40">
                  {formatDateTime(post.scheduled_at)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[post.status])} />
                    <span className="text-xs text-white/60">{STATUS_LABEL[post.status]}</span>
                  </div>
                </td>
              </tr>
            ));
          })}
        </tbody>
      </table>
    </div>
  );
}
