"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { PostCard } from "@/components/PostCard";
import { api, type Post, type PostStatus, type ContentPlan } from "@/lib/api";
import { cn } from "@/lib/utils";

const STATUS_FILTERS: { value: PostStatus | "all"; label: string }[] = [
  { value: "all",             label: "Все" },
  { value: "published",       label: "Опубликованы" },
  { value: "pending_approval",label: "На апруве" },
  { value: "draft",           label: "Черновики" },
  { value: "failed",          label: "Ошибки" },
];

export default function ProjectPostsPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PostStatus | "all">("all");

  useEffect(() => {
    api.contentPlans.list(projectId).then(async (plans) => {
      const planIds = new Set(plans.map((p: ContentPlan) => p.id));
      const allPosts = await api.posts.list();
      setPosts(allPosts.filter((p) => planIds.has(p.content_plan_id)));
    }).finally(() => setLoading(false));
  }, [projectId]);

  const filtered = filter === "all" ? posts : posts.filter((p) => p.status === filter);

  return (
    <>
      <Header
        title="История постов"
        subtitle={`${filtered.length} постов`}
        actions={
          <Link href={`/dashboard/projects/${id}`} className="btn-ghost text-sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            К плану
          </Link>
        }
      />

      <div className="p-6 space-y-5">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all",
                filter === value
                  ? "bg-brand-500 text-white"
                  : "bg-surface-700 text-white/50 hover:text-white hover:bg-surface-600"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Posts grid */}
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-44 bg-surface-700/50" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card py-16 text-center text-sm text-white/30">
            Постов с таким статусом нет
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
