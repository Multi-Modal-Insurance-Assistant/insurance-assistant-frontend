"use client";

import { useId, useRef, useState } from "react";
import { FileText, ImageIcon, Upload, FileType2 } from "lucide-react";
import clsx from "clsx";

import type { FileInfo } from "@/lib/types";
import { fileKindLabel, formatBytes, formatDateTime } from "@/lib/format";
import { LoadingDots } from "@/components/LoadingDots";

const ACCEPT =
  ".pdf,.docx,.png,.jpg,.jpeg,.webp,.tiff,.tif,.bmp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*";

const MAX_BYTES = 5 * 1024 * 1024;

type Props = {
  files: FileInfo[];
  maxFiles: number;
  uploading: boolean;
  onUpload: (files: File[]) => void | Promise<void>;
  onError: (message: string) => void;
};

export function DocumentsPanel({ files, maxFiles, uploading, onUpload, onError }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const remaining = Math.max(0, maxFiles - files.length);
  const disabled = uploading || remaining === 0;

  function selectFiles(picked: FileList | null) {
    if (!picked || picked.length === 0) return;
    const list = Array.from(picked);

    if (list.length > remaining) {
      if (remaining === 0) {
        onError(
          `You've reached the ${maxFiles}-document limit for this session. Please reset before uploading more.`,
        );
      } else {
        onError(
          `You can add at most ${remaining} more file${remaining === 1 ? "" : "s"} ` +
            `(limit: ${maxFiles} per session). Please pick fewer files or reset to start over.`,
        );
      }
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const tooBig = list.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      onError(`"${tooBig.name}" is larger than 5 MB. Please choose a smaller file.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    void onUpload(list);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section
      aria-label="Documents"
      className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-slate-900">Your documents</h2>
        <p className="text-xs text-slate-500">
          PDF, Word, or image files — up to 5 MB each (max {maxFiles} per session).
        </p>
      </div>

      <div
        className={clsx(
          "mx-4 rounded-lg border-2 border-dashed transition-colors",
          disabled
            ? "border-slate-200 bg-slate-50/50 opacity-60"
            : dragActive
              ? "border-brand-500 bg-brand-50"
              : "border-slate-300 bg-slate-50 hover:bg-slate-100",
        )}
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          if (disabled) return;
          e.preventDefault();
          setDragActive(false);
          selectFiles(e.dataTransfer.files);
        }}
      >
        <label
          htmlFor={inputId}
          className={clsx(
            "flex flex-col items-center justify-center gap-1.5 px-4 py-6 text-center",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {uploading ? (
            <LoadingDots label="Processing your document…" />
          ) : (
            <>
              <Upload className="h-5 w-5 text-slate-500" aria-hidden />
              <span className="text-sm font-medium text-slate-700">
                {remaining === 0
                  ? "Session is full — reset to upload more"
                  : "Click to upload or drag & drop"}
              </span>
              <span className="text-xs text-slate-500">
                {remaining} slot{remaining === 1 ? "" : "s"} left
              </span>
            </>
          )}
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            multiple
            accept={ACCEPT}
            disabled={disabled}
            onChange={(e) => selectFiles(e.target.files)}
            className="sr-only"
          />
        </label>
      </div>

      <ul className="mt-3 mb-2 px-4 pb-3 space-y-2">
        {files.length === 0 ? (
          <li className="text-xs text-slate-400 text-center py-2">
            No documents uploaded yet.
          </li>
        ) : (
          files.map((file) => <FileRow key={file.file_id} file={file} />)
        )}
      </ul>
    </section>
  );
}

function FileRow({ file }: { file: FileInfo }) {
  const kind = fileKindLabel(file.mime_type, file.filename);
  const Icon = kind === "PDF" ? FileText : kind === "DOCX" ? FileType2 : ImageIcon;
  const tone =
    kind === "PDF"
      ? "bg-red-50 text-red-700 ring-red-100"
      : kind === "DOCX"
        ? "bg-blue-50 text-blue-700 ring-blue-100"
        : "bg-emerald-50 text-emerald-700 ring-emerald-100";

  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 animate-fade-up">
      <span
        className={clsx(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md ring-1",
          tone,
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-900 truncate" title={file.filename}>
          {file.filename}
        </p>
        <p className="text-xs text-slate-500">
          {kind}
          {file.page_count ? ` · ${file.page_count} page${file.page_count === 1 ? "" : "s"}` : ""} ·{" "}
          {formatBytes(file.size_bytes)}
        </p>
        <p className="text-[11px] text-slate-400">Uploaded {formatDateTime(file.uploaded_at)}</p>
      </div>
    </li>
  );
}
