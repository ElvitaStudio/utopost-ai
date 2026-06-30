"use client";

import { useEffect, useState } from "react";
import { BarChart3, CheckCircle2, Clock, Globe2, RefreshCw } from "lucide-react";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { PostCard } from "@/components/PostCard";
import { api, type Post, type Project } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { shellTranslations } from "@/lib/i18n";

export default function DashboardPage() {
  const { lang } = useLanguage();
  const t = shellTranslations[lang];
  const [posts, setPosts] = useState<Post[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.posts.list().catch(() => [] as Post[]),
      api.projects.list().catch(() => [] as Project[]),
    ]).then(([p, pr]) => {
      setPosts(p);
      setProjects(pr);
      setLoading(false);
    });
  }, []);

  const published = posts.filter((p) => p.status === "published").length;
  const pending   = posts.filter((p) => p.status === "pending_approval").length;
  const nextPost  = posts
    .filter((p) => p.status === "draft" || p.status === "approved")
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())[0];

  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  return (
    <>
      <Header
        title={t.dash_title}
        subtitle={t.dash_subtitle}
        actions={
          <button
            className="btn-ghost text-sm"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.dash_refresh}
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={t.dash_stat_published}
            value={loading ? "—" : published}
            icon={CheckCircle2}
            trend={{ value: t.dash_stat_published_trend, positive: true }}
            accent
          />
          <StatCard
            label={t.dash_stat_projects}
            value={loading ? "—" : projects.length}
            icon={Globe2}
          />
          <StatCard
            label={t.dash_stat_pending}
            value={loading ? "—" : pending}
            icon={Clock}
          />
          <StatCard
            label={t.dash_stat_total}
            value={loading ? "—" : posts.length}
            icon={BarChart3}
          />
        </div>

        {/* Next scheduled */}
        {nextPost && (
          <div className="card border-brand-500/20 bg-brand-500/5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-400 mb-2">
              {t.dash_next_publish}
            </p>
            <p className="text-sm text-white/80 line-clamp-2">{nextPost.text}</p>
            <p className="mt-2 text-xs text-white/30">
              {new Date(nextPost.scheduled_at).toLocaleString(t.locale_code)}
            </p>
          </div>
        )}

        {/* Recent posts */}
        <div>
          <h2 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">
            {t.dash_recent_posts}
          </h2>
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card animate-pulse h-40 bg-surface-700/50" />
              ))}
            </div>
          ) : recentPosts.length === 0 ? (
            <div className="card py-12 text-center text-sm text-white/30">
              {t.dash_no_posts}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {recentPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
