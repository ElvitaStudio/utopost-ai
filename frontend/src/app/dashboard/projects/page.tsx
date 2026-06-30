"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FolderKanban, ArrowRight, Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { api, type Project } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { shellTranslations } from "@/lib/i18n";

export default function ProjectsPage() {
  const { lang } = useLanguage();
  const t = shellTranslations[lang];
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.projects.list().then(setProjects).finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: number) {
    if (!confirm(t.proj_delete_confirm)) return;
    await api.projects.delete(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <>
      <Header
        title={t.proj_title}
        subtitle={`${projects.length} ${t.proj_count_suffix}`}
        actions={
          <Link href="/dashboard/projects/new" className="btn-primary text-sm">
            <Plus className="h-4 w-4" />
            {t.proj_new}
          </Link>
        }
      />

      <div className="p-6">
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-36 bg-surface-700/50" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-700 text-white/20">
              <FolderKanban className="h-7 w-7" />
            </div>
            <div>
              <p className="font-semibold text-white/60">{t.proj_empty_title}</p>
              <p className="text-sm text-white/30 mt-1">{t.proj_empty_sub}</p>
            </div>
            <Link href="/dashboard/projects/new" className="btn-primary mt-2">
              <Plus className="h-4 w-4" />
              {t.proj_create}
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <div key={project.id} className="card group hover:border-white/10 transition-colors flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="opacity-0 group-hover:opacity-100 btn-ghost h-8 w-8 p-0 justify-center text-white/30 hover:text-rose-400 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-white">{project.name}</h3>
                  {project.description && (
                    <p className="mt-1 text-sm text-white/40 line-clamp-2">{project.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.niche && (
                      <span className="badge bg-surface-600 text-white/50">{project.niche}</span>
                    )}
                    <span className="badge bg-surface-600 text-white/50">{project.tone}</span>
                    <span className="badge bg-surface-600 text-white/50">{project.approval_mode}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="text-xs text-white/25">{formatDate(project.created_at)}</span>
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="btn-ghost h-8 px-3 text-xs text-brand-400 hover:text-brand-300"
                  >
                    {t.proj_open}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
