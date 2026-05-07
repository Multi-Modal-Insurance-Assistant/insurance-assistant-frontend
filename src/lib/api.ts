import type {
  ChatResponse,
  SessionInfo,
  UploadResponse,
} from "@/lib/types";

const API_BASE = "/api/backend";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly detail: string,
  ) {
    super(detail);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    let code = "unknown";
    try {
      const body = (await res.json()) as { detail?: string; code?: string };
      detail = body.detail ?? detail;
      code = body.code ?? code;
    } catch {
      // body wasn't JSON; keep defaults
    }
    throw new ApiError(res.status, code, detail);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  getSession: () => request<SessionInfo>("/session"),
  resetSession: () => request<void>("/session", { method: "DELETE" }),
  upload: (files: File[]) => {
    const fd = new FormData();
    for (const f of files) fd.append("files", f);
    return request<UploadResponse>("/upload", { method: "POST", body: fd });
  },
  chat: (question: string) =>
    request<ChatResponse>("/chat", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
};
