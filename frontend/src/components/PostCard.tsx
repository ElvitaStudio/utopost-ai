import { Clock, CheckCircle2, XCircle, AlertCircle, Loader2, FileText } from "lucide-react";
import { cn, formatDateTime, relativeTime } from "@/lib/utils";
import type { Post, PostStatus } from "@/lib/api";

const STATUS_CONFIG: Record<PostStatus, { label: string; color: string; icon: React.ElementType }> = {
  draft:            { label: "Черновик",   color: "bg-slate-500/15 text-slate-400", icon: FileText },
  pending_approval: { label: "На апруве",  color: "bg-amber-500/15 text-amber-400", icon: Clock },
  approved:         { label: "Одобрен",    color: "bg-emerald-500/15 text-emerald-400", icon: CheckCircle2 },
  rejected:         { label: "Отклонён",   color: "bg-rose-500/15 text-rose-400", icon: XCircle },
  published:        { label: "Опубликован", color: "bg-brand-500/15 text-brand-400", icon: CheckCircle2 },
  failed:           { label: "Ошибка",     color: "bg-rose-500/15 text-rose-400", icon: AlertCircle },
};

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const cfg = STATUS_CONFIG[post.status];
  const Icon = cfg.icon;

  return (
    <div className="card flex flex-col gap-3 hover:border-white/10 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <span className={cn("badge", cfg.color)}>
          <Icon className="mr-1 h-3 w-3" />
          {cfg.label}
        </span>
        <time className="text-xs text-white/30">{relativeTime(post.created_at)}</time>
      </div>

      {/* Text preview */}
      <p className="line-clamp-3 text-sm leading-relaxed text-white/70">{post.text}</p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-white/5">
        <div className="flex items-center gap-1.5 text-xs text-white/30">
          <Clock className="h-3 w-3" />
          {formatDateTime(post.scheduled_at)}
        </div>
        {post.published_at && (
          <span className="text-xs text-emerald-400">
            Опубликован {formatDateTime(post.published_at)}
          </span>
        )}
        {post.error_message && (
          <span className="text-xs text-rose-400 truncate max-w-[180px]" title={post.error_message}>
            {post.error_message}
          </span>
        )}
      </div>
    </div>
  );
}
