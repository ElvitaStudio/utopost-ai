const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8020";

export const TOKEN_KEY = "autopost_token";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, text);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Types ──────────────────────────────────────────────────────────────────

export type PostStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "published"
  | "failed";

export type PlatformType = "telegram" | "instagram" | "twitter" | "linkedin";
export type EcomPlatform = "shopify" | "prom_ua" | "rozetka";
export type EcomJobStatus = "pending" | "processing" | "done" | "failed";

export interface User {
  id: number;
  email: string;
  name: string | null;
  plan: string;
  telegram_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Project {
  id: number;
  owner_id: number;
  name: string;
  description: string | null;
  niche: string | null;
  tone: string;
  approval_mode: string;
  created_at: string;
}

export interface Platform {
  id: number;
  project_id: number;
  platform_type: PlatformType;
  chat_id: string;
  is_active: boolean;
  created_at: string;
}

export interface ContentPlan {
  id: number;
  project_id: number;
  week_start: string;
  raw_plan: string;
  created_at: string;
}

export interface Post {
  id: number;
  content_plan_id: number;
  platform_id: number;
  text: string;
  media_url: string | null;
  scheduled_at: string;
  status: PostStatus;
  retry_count: number;
  published_at: string | null;
  error_message: string | null;
  created_at: string;
}

export interface EcomItem {
  id: number;
  job_id: number;
  original_name: string;
  attributes: string | null;
  gen_title: string | null;
  gen_description: string | null;
  gen_seo_title: string | null;
  gen_seo_description: string | null;
  gen_tags: string | null;
  status: string;
  error_message: string | null;
}

export interface EcomJob {
  id: number;
  platform: EcomPlatform;
  status: EcomJobStatus;
  total_items: number;
  processed_items: number;
  error_message: string | null;
  created_at: string;
  finished_at: string | null;
  items?: EcomItem[];
}

// ── Auth helpers ───────────────────────────────────────────────────────────

function saveSession(data: AuthToken): void {
  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem("autopost_user", JSON.stringify(data.user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("autopost_user");
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("autopost_user");
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

// ── API ────────────────────────────────────────────────────────────────────

export const api = {
  auth: {
    register: async (email: string, password: string, name?: string): Promise<AuthToken> => {
      const data = await request<AuthToken>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      });
      saveSession(data);
      return data;
    },

    // /auth/login expects OAuth2 form (application/x-www-form-urlencoded)
    login: async (email: string, password: string): Promise<AuthToken> => {
      const body = new URLSearchParams({ username: email, password });
      const res = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => res.statusText);
        throw new ApiError(res.status, text);
      }
      const data = (await res.json()) as AuthToken;
      saveSession(data);
      return data;
    },

    me: () => request<User>("/auth/me"),

    logout: () => clearSession(),
  },

  projects: {
    list: () => request<Project[]>("/projects/"),
    get: (id: number) => request<Project>(`/projects/${id}`),
    create: (data: Omit<Project, "id" | "owner_id" | "created_at">) =>
      request<Project>("/projects/", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Project>) =>
      request<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/projects/${id}`, { method: "DELETE" }),
  },

  platforms: {
    list: (projectId?: number) =>
      request<Platform[]>(`/platforms/${projectId ? `?project_id=${projectId}` : ""}`),
    create: (data: { project_id: number; platform_type: PlatformType; chat_id: string; bot_token?: string }) =>
      request<Platform>("/platforms/", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/platforms/${id}`, { method: "DELETE" }),
  },

  contentPlans: {
    list: (projectId?: number) =>
      request<ContentPlan[]>(`/content-plans/${projectId ? `?project_id=${projectId}` : ""}`),
    generate: (projectId: number) =>
      request<ContentPlan>(`/content-plans/generate/${projectId}`, { method: "POST" }),
  },

  posts: {
    list: (params?: { status?: PostStatus; platform_id?: number }) => {
      const qs = new URLSearchParams(params as Record<string, string>).toString();
      return request<Post[]>(`/posts/${qs ? `?${qs}` : ""}`);
    },
    get: (id: number) => request<Post>(`/posts/${id}`),
  },

  ecom: {
    createJob: (platform: EcomPlatform, file: File) => {
      const form = new FormData();
      form.append("platform", platform);
      form.append("file", file);
      return fetch(`${BASE}/ecom/jobs`, {
        method: "POST",
        headers: authHeaders(),
        body: form,
      }).then((r) => {
        if (!r.ok) throw new ApiError(r.status, r.statusText);
        return r.json() as Promise<EcomJob>;
      });
    },
    getJob: (id: number) => request<EcomJob>(`/ecom/jobs/${id}`),
    exportUrl: (id: number) => `${BASE}/ecom/jobs/${id}/export`,
  },

  health: () => request<{ status: string }>("/health"),
};
