export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function fileKindLabel(mimeType: string, filename: string): string {
  const lower = (mimeType || "").toLowerCase();
  const name = filename.toLowerCase();
  if (lower.includes("pdf") || name.endsWith(".pdf")) return "PDF";
  if (lower.includes("wordprocessingml") || name.endsWith(".docx")) return "DOCX";
  if (lower.startsWith("image/")) return "Image";
  return "File";
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
