"use client";

import { useEffect, useRef } from "react";
import { MessageSquareText, Sparkles } from "lucide-react";

import type { ChatMessage } from "@/lib/types";
import { MessageBubble } from "@/components/MessageBubble";
import { ChatInput } from "@/components/ChatInput";
import { LoadingDots } from "@/components/LoadingDots";

type Props = {
  messages: ChatMessage[];
  thinking: boolean;
  hasDocuments: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
};

const SUGGESTIONS = [
  "What are the main coverage limits?",
  "Are pre-existing conditions excluded?",
  "How do I file a claim?",
  "Tóm tắt quyền lợi chính trong tài liệu này",
];

export function ChatPanel({
  messages,
  thinking,
  hasDocuments,
  draft,
  onDraftChange,
  onSend,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, thinking]);

  return (
    <section
      aria-label="Chat"
      className="flex flex-1 min-h-0 flex-col rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-4 space-y-4"
      >
        {messages.length === 0 && !thinking ? (
          <EmptyState hasDocuments={hasDocuments} onPick={onDraftChange} />
        ) : (
          messages.map((m) => <MessageBubble key={m.id} message={m} />)
        )}
        {thinking && (
          <div className="flex items-center gap-2.5 animate-fade-up">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Sparkles className="h-4 w-4" aria-hidden />
            </div>
            <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 ring-1 ring-slate-200">
              <LoadingDots label="Thinking…" />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 p-3 sm:p-4">
        <ChatInput
          value={draft}
          onChange={onDraftChange}
          onSubmit={onSend}
          disabled={thinking || !hasDocuments}
          placeholder={
            hasDocuments
              ? "Ask a question about your documents…"
              : "Upload a document first to start asking questions"
          }
        />
        <p className="mt-1.5 px-1 text-[11px] text-slate-400">
          Answers come only from your uploaded files. Press Enter to send,
          Shift + Enter for a newline.
        </p>
      </div>
    </section>
  );
}

function EmptyState({
  hasDocuments,
  onPick,
}: {
  hasDocuments: boolean;
  onPick: (suggestion: string) => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center px-4 py-8 text-slate-500">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <MessageSquareText className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-700">
        {hasDocuments ? "Ask anything about your documents" : "Upload a document to get started"}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500">
        Every answer comes from your uploaded files and shows the exact source it was taken from.
      </p>
      {hasDocuments && (
        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
          {SUGGESTIONS.map((q) => (
            <li key={q}>
              <button
                type="button"
                onClick={() => onPick(q)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 hover:border-brand-300 hover:bg-brand-50"
              >
                {q}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
