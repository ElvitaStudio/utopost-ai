"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, Download, Loader2, CheckCircle2, AlertCircle, FileSpreadsheet } from "lucide-react";
import { Header } from "@/components/Header";
import { api, type EcomJob, type EcomPlatform } from "@/lib/api";
import { cn, formatDateTime } from "@/lib/utils";

const PLATFORMS: { id: EcomPlatform; label: string; desc: string }[] = [
  { id: "shopify",  label: "Shopify",  desc: "EN, SEO-rich HTML, tags" },
  { id: "prom_ua",  label: "Prom.ua",  desc: "UA, маркований список" },
  { id: "rozetka",  label: "Rozetka",  desc: "UA, детальний опис" },
];

export default function EcomPage() {
  const [platform, setPlatform] = useState<EcomPlatform>("shopify");
  const [file, setFile] = useState<File | null>(null);
  const [job, setJob] = useState<EcomJob | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll job status while processing
  useEffect(() => {
    if (!job || job.status === "done" || job.status === "failed") {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(async () => {
      const updated = await api.ecom.getJob(job.id).catch(() => null);
      if (updated) setJob(updated);
    }, 2500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [job?.id, job?.status]);

  async function handleUpload() {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const newJob = await api.ecom.createJob(platform, file);
      setJob(newJob);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (e: any) {
      setError(e?.message ?? "Ошибка загрузки");
    } finally {
      setUploading(false);
    }
  }

  const progress = job ? Math.round((job.processed_items / Math.max(job.total_items, 1)) * 100) : 0;

  return (
    <>
      <Header
        title="E-commerce генератор"
        subtitle="Bulk генерация описаний товаров через AI"
      />

      <div className="p-6 space-y-6 max-w-2xl">
        {/* Upload form */}
        <div className="card space-y-5">
          <div>
            <h2 className="font-semibold text-white mb-1">Загрузить CSV</h2>
            <p className="text-sm text-white/40">
              Обязательная колонка: <code className="text-brand-400">name</code>. Остальные — атрибуты товара.
            </p>
          </div>

          {/* Platform selector */}
          <div>
            <label className="label">Целевая платформа</label>
            <div className="grid grid-cols-3 gap-2">
              {PLATFORMS.map(({ id, label, desc }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlatform(id)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-sm text-left transition-all",
                    platform === id
                      ? "border-brand-500 bg-brand-500/10"
                      : "border-white/10 bg-surface-700 hover:border-white/20"
                  )}
                >
                  <p className={cn("font-semibold", platform === id ? "text-brand-400" : "text-white/70")}>
                    {label}
                  </p>
                  <p className="text-[11px] text-white/30 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* File drop zone */}
          <div>
            <label className="label">CSV файл</label>
            <label
              className={cn(
                "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-all",
                file ? "border-brand-500/50 bg-brand-500/5" : "border-white/10 hover:border-white/20 bg-surface-700/30"
              )}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-600 text-white/40">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              {file ? (
                <div>
                  <p className="font-medium text-white">{file.name}</p>
                  <p className="text-xs text-white/40 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-white/60">Нажми или перетащи CSV</p>
                  <p className="text-xs text-white/30 mt-1">Только .csv файлы</p>
                </div>
              )}
            </label>
          </div>

          {error && (
            <p className="flex items-center gap-2 text-sm text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button
            className="btn-primary w-full justify-center"
            disabled={!file || uploading}
            onClick={handleUpload}
          >
            {uploading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Загружаем…</>
            ) : (
              <><Upload className="h-4 w-4" />Запустить генерацию</>
            )}
          </button>

          {/* CSV example */}
          <details className="group">
            <summary className="cursor-pointer text-xs text-white/30 hover:text-white/50 transition-colors">
              Пример CSV формата
            </summary>
            <pre className="mt-2 rounded-lg bg-surface-900 px-4 py-3 text-xs text-white/50 overflow-x-auto">
{`name,attributes
iPhone 15 Pro,color: black; storage: 256GB
AirPods Pro 2,anc: yes; battery: 6h
Nike Air Max 90,size: 42; color: white/red`}
            </pre>
          </details>
        </div>

        {/* Job status */}
        {job && (
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">
                  Задание #{job.id}
                  <span className="ml-2 text-xs font-normal text-white/40">
                    {PLATFORMS.find((p) => p.id === job.platform)?.label}
                  </span>
                </h3>
                <p className="text-xs text-white/30 mt-0.5">
                  Создано {formatDateTime(job.created_at)}
                </p>
              </div>
              <StatusBadge status={job.status} />
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-xs text-white/40 mb-1.5">
                <span>{job.processed_items} / {job.total_items} товаров</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-600 overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    job.status === "failed" ? "bg-rose-500" : "bg-brand-500"
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {job.error_message && (
              <p className="text-xs text-rose-400">{job.error_message}</p>
            )}

            {job.status === "done" && (
              <a
                href={api.ecom.exportUrl(job.id)}
                className="btn-primary w-full justify-center"
                download
              >
                <Download className="h-4 w-4" />
                Скачать результат CSV
              </a>
            )}

            {(job.status === "pending" || job.status === "processing") && (
              <p className="flex items-center gap-2 text-xs text-white/40">
                <Loader2 className="h-3 w-3 animate-spin" />
                Генерация идёт… обновляется автоматически
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function StatusBadge({ status }: { status: EcomJob["status"] }) {
  const cfg = {
    pending:    { label: "В очереди",   cls: "bg-slate-500/15 text-slate-400" },
    processing: { label: "Генерируется", cls: "bg-amber-500/15 text-amber-400" },
    done:       { label: "Готово",       cls: "bg-emerald-500/15 text-emerald-400" },
    failed:     { label: "Ошибка",       cls: "bg-rose-500/15 text-rose-400" },
  }[status];
  return <span className={cn("badge", cfg.cls)}>{cfg.label}</span>;
}
