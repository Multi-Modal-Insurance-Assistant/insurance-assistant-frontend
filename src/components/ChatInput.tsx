"use client";

import { useEffect, useRef } from "react";
import { Send } from "lucide-react";
import clsx from "clsx";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  placeholder?: string;
};

export function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder = "Ask a question about your documents…",
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) onSubmit();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim()) onSubmit();
      }}
      className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-brand-200 focus-within:border-brand-400"
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 resize-none bg-transparent px-1.5 py-1.5 text-sm text-slate-900 placeholder-slate-400 outline-none"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className={clsx(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition",
          disabled || !value.trim()
            ? "bg-slate-300 cursor-not-allowed"
            : "bg-brand-600 hover:bg-brand-700",
        )}
      >
        <Send className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}
