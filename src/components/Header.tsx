"use client";

import { ShieldCheck, Trash2 } from "lucide-react";

type Props = {
  fileCount: number;
  maxFiles: number;
  onReset: () => void;
  resetting: boolean;
};

export function Header({ fileCount, maxFiles, onReset, resetting }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="mx-auto w-full max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold leading-tight truncate">
              Insurance Assistant
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {fileCount} / {maxFiles} document{maxFiles === 1 ? "" : "s"} in this session
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={resetting}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">{resetting ? "Resetting…" : "Reset session"}</span>
          <span className="sm:hidden">{resetting ? "…" : "Reset"}</span>
        </button>
      </div>
    </header>
  );
}
