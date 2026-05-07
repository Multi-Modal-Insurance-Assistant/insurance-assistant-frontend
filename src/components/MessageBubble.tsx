"use client";

import { Fragment } from "react";
import { Sparkles, User, FileText } from "lucide-react";
import clsx from "clsx";

import type { ChatMessage, Citation } from "@/lib/types";

const CITATION_RE = /(\[#\d+\])/g;

type Props = {
  message: ChatMessage;
};

export function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  return (
    <div
      className={clsx(
        "flex gap-2.5 animate-fade-up",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      {!isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Sparkles className="h-4 w-4" aria-hidden />
        </div>
      )}

      <div
        className={clsx(
          "max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
          isUser
            ? "bg-brand-600 text-white rounded-br-sm"
            : "bg-white text-slate-900 ring-1 ring-slate-200 rounded-bl-sm",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        ) : (
          <>
            <AnswerText answer={message.content} citations={message.citations} />
            {message.citations.length > 0 && (
              <CitationList citations={message.citations} />
            )}
          </>
        )}
      </div>

      {isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
          <User className="h-4 w-4" aria-hidden />
        </div>
      )}
    </div>
  );
}

function AnswerText({
  answer,
  citations,
}: {
  answer: string;
  citations: Citation[];
}) {
  const byIndex = new Map(citations.map((c) => [c.index, c]));
  const parts = answer.split(CITATION_RE);
  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((part, i) => {
        const m = part.match(/^\[#(\d+)\]$/);
        if (m) {
          const idx = Number(m[1]);
          const c = byIndex.get(idx);
          return (
            <Fragment key={i}>
              <CitationChip index={idx} citation={c} />
            </Fragment>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </p>
  );
}

function CitationChip({
  index,
  citation,
}: {
  index: number;
  citation: Citation | undefined;
}) {
  const label = citation
    ? `${citation.filename} — ${citation.location}`
    : `Source ${index}`;
  return (
    <a
      href={`#citation-${index}`}
      title={label}
      aria-label={label}
      className="mx-0.5 inline-flex h-4 min-w-[1.1rem] translate-y-[-1px] items-center justify-center rounded bg-brand-100 px-1 align-baseline text-[10px] font-semibold text-brand-700 hover:bg-brand-200"
    >
      {index}
    </a>
  );
}

function CitationList({ citations }: { citations: Citation[] }) {
  return (
    <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
      {citations.map((c) => (
        <li
          key={`${c.chunk_id}-${c.index}`}
          id={`citation-${c.index}`}
          className="flex items-start gap-2 text-xs text-slate-600"
        >
          <span className="mt-0.5 flex h-4 min-w-[1.1rem] items-center justify-center rounded bg-brand-100 px-1 text-[10px] font-semibold text-brand-700">
            {c.index}
          </span>
          <FileText className="h-3.5 w-3.5 mt-0.5 text-slate-400 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">
            <span className="font-medium text-slate-800">{c.filename}</span>
            <span className="text-slate-500"> — {c.location}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
