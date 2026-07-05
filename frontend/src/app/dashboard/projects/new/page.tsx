"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Header } from "@/components/Header";
import { api, type PlatformType } from "@/lib/api";
import { cn } from "@/lib/utils";
import { clearSession } from "@/lib/api";

const TONES = ["professional", "friendly", "humorous", "inspirational", "educational"];
const LANGUAGES = ["Русский", "Украинский", "English"];
const FREQUENCIES = ["Ежедневно", "3 раза в неделю", "5 раз в неделю", "Еженедельно"];

const PLATFORMS: { id: PlatformType; label: string; desc: string }[] = [
  { id: "telegram",  label: "Telegram",  desc: "Канал или группа" },
  { id: "instagram", label: "Instagram", desc: "Фото и Reels" },
  { id: "twitter",   label: "Twitter/X", desc: "Посты до 280 символов" },
  { id: "linkedin",  label: "LinkedIn",  desc: "Профессиональный контент" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [tone, setTone] = useState("professional");
  const [language, setLanguage] = useState("Русский");
  const [frequency, setFrequency] = useState("Ежедневно");
  const [approvalMode, setApprovalMode] = useState<"auto" | "preview">("auto");
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformType[]>([]);

  function togglePlatform(id: PlatformType) {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function handleSubmit() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const project = await api.projects.create({
        name,
        description: `${language} | ${frequency}`,
        niche,
        tone,
        approval_mode: approvalMode,
      });
      await Promise.allSettled(
        selectedPlatforms.map((pt) =>
          api.platforms.create({ project_id: project.id, platform_type: pt, chat_id: "pending" })
        )
      );
      router.push(`/dashboard/projects/${project.id}`);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes("401")) {
        clearSession();
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header title="Новый проект" subtitle={`Шаг ${step} из 3`} />

      <div className="p-6 max-w-xl mx-auto">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-all",
                step >= s ? "bg-brand-500" : "bg-surface-600"
              )}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="card space-y-5">
            <div>
              <h2 className="text-lg font-semibold mb-1">Расскажи о проекте</h2>
              <p className="text-sm text-white/40">AI будет генерировать контент под твою нишу</p>
            </div>
            <div>
              <label className="label">Название проекта *</label>
              <input
                className="input"
                placeholder="Мой крутой бренд"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Ниша / тема</label>
              <input
                className="input"
                placeholder="Напр: фитнес, e-commerce, SaaS, путешествия…"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Язык контента</label>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm transition-all",
                      language === lang
                        ? "border-brand-500 bg-brand-500/10 text-brand-400"
                        : "border-white/10 bg-surface-700 text-white/50 hover:border-white/20"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="btn-primary w-full justify-center"
              disabled={!name.trim()}
              onClick={() => setStep(2)}
            >
              Далее
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="card space-y-5">
            <div>
              <h2 className="text-lg font-semibold mb-1">Стиль и расписание</h2>
              <p className="text-sm text-white/40">Как AI должен писать и как часто публиковать</p>
            </div>
            <div>
              <label className="label">Тон контента</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm capitalize transition-all",
                      tone === t
                        ? "border-brand-500 bg-brand-500/10 text-brand-400"
                        : "border-white/10 bg-surface-700 text-white/50 hover:border-white/20"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Частота публикаций</label>
              <div className="grid grid-cols-2 gap-2">
                {FREQUENCIES.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFrequency(f)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm transition-all",
                      frequency === f
                        ? "border-brand-500 bg-brand-500/10 text-brand-400"
                        : "border-white/10 bg-surface-700 text-white/50 hover:border-white/20"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Режим публикации</label>
              <div className="grid grid-cols-2 gap-2">
                {(["auto", "preview"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setApprovalMode(m)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-sm transition-all text-left",
                      approvalMode === m
                        ? "border-brand-500 bg-brand-500/10 text-brand-400"
                        : "border-white/10 bg-surface-700 text-white/50 hover:border-white/20"
                    )}
                  >
                    <p className="font-medium">
                      {m === "auto" ? "⚡ Авто" : "👁️ Превью"}
                    </p>
                    <p className="text-xs mt-0.5 text-current opacity-60">
                      {m === "auto" ? "Публикует сразу" : "Сначала согласование"}
                    </p>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1 justify-center" onClick={() => setStep(1)}>
                Назад
              </button>
              <button className="btn-primary flex-1 justify-center" onClick={() => setStep(3)}>
                Далее
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card space-y-5">
            <div>
              <h2 className="text-lg font-semibold mb-1">Выбери платформы</h2>
              <p className="text-sm text-white/40">Куда публиковать контент</p>
            </div>
            <div className="space-y-2">
              {PLATFORMS.map(({ id, label, desc }) => {
                const selected = selectedPlatforms.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => togglePlatform(id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all",
                      selected
                        ? "border-brand-500 bg-brand-500/10"
                        : "border-white/10 bg-surface-700 hover:border-white/20"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all",
                        selected
                          ? "border-brand-500 bg-brand-500 text-white"
                          : "border-white/20 bg-transparent"
                      )}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </div>
                    <div className="text-left">
                      <p className={cn("font-medium", selected ? "text-brand-400" : "text-white/70")}>
                        {label}
                      </p>
                      <p className="text-xs text-white/30">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1 justify-center" onClick={() => setStep(2)}>
                Назад
              </button>
              <button
                className="btn-primary flex-1 justify-center"
                disabled={loading}
                onClick={handleSubmit}
              >
                {loading ? "Создаём…" : "Создать проект"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
