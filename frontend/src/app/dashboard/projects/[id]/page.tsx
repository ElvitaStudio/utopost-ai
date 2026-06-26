"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { RefreshCw, FileText, Loader2, ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { PlanTable } from "@/components/PlanTable";
import { PlatformBadge } from "@/components/PlatformBadge";
import { api, type Project, type ContentPlan, type Post, type Platform, type PlatformType } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);

  const [project, setProject] = useState<Project | null>(null);
  const [plans, setPlans] = useState<ContentPlan[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    Promise.all([
      api.projects.get(projectId),
      api.contentPlans.list(projectId),
      api.posts.list(),
      api.platforms.list(projectId),
    ])
      .then(([proj, pl, po, plat]) => {
        setProject(proj);
        setPlans(pl);
        // Filter posts that belong to plans of this project
        const planIds = new Set(pl.map((p) => p.id));
        setPosts(po.filter((p) => planIds.has(p.content_plan_id)));
        setPlatforms(plat);
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  const platformMap: Record<number, PlatformType> = Object.fromEntries(
    platforms.map((p) => [p.id, p.platform_type])
  );

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const newPlan = await api.contentPlans.generate(projectId);
      setPlans((prev) => [newPlan, ...prev]);
    } catch (e) {
      alert("Ошибка генерации плана. Проверьте ANTHROPIC_API_KEY.");
    } finally {
      setRegenerating(false);
    }
  }

  const activePlan = plans[0];

  return (
    <>
      <Header
        title={project?.name ?? "Проект"}
        subtitle={project ? `Ниша: ${project.niche ?? "—"} · Тон: ${project.tone}` : undefined}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/projects/${id}/posts`}
              className="btn-ghost text-sm"
            >
              <FileText className="h-3.5 w-3.5" />
              История постов
            </Link>
            <button
              className="btn-primary text-sm"
              onClick={handleRegenerate}
              disabled={regenerating}
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Регенерировать план
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Platforms */}
        <div className="card">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3">
            Платформы
          </h2>
          {platforms.length === 0 ? (
            <p className="text-sm text-white/30">Платформы не подключены</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <PlatformBadge key={p.id} type={p.platform_type} />
              ))}
            </div>
          )}
        </div>

        {/* Plan info */}
        {activePlan && (
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Текущий контент-план
              </h2>
              <p className="text-xs text-white/30 mt-0.5">
                Создан {formatDate(activePlan.created_at)} · {posts.length} постов
              </p>
            </div>
            <div className="text-xs text-white/30">
              {plans.length > 1 && `+${plans.length - 1} архивных`}
            </div>
          </div>
        )}

        {/* Plan table */}
        {loading ? (
          <div className="card animate-pulse h-80 bg-surface-700/50" />
        ) : (
          <PlanTable posts={posts} platformMap={platformMap} />
        )}
      </div>
    </>
  );
}
