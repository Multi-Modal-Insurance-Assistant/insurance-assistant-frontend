"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiError, api } from "@/lib/api";
import { uid } from "@/lib/format";
import type { ChatMessage, FileInfo } from "@/lib/types";

import { Header } from "@/components/Header";
import { DocumentsPanel } from "@/components/DocumentsPanel";
import { ChatPanel } from "@/components/ChatPanel";
import { ErrorBanner } from "@/components/ErrorBanner";

const DEFAULT_MAX_FILES = 2;

export default function HomePage() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [maxFiles, setMaxFiles] = useState<number>(DEFAULT_MAX_FILES);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    try {
      const session = await api.getSession();
      setFiles(session.files);
      setMaxFiles(session.max_files);
    } catch (err) {
      setError(toMessage(err, "Failed to start a session."));
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const handleUpload = useCallback(async (picked: File[]) => {
    setError(null);
    setUploading(true);
    try {
      await api.upload(picked);
      const session = await api.getSession();
      setFiles(session.files);
      setMaxFiles(session.max_files);
    } catch (err) {
      setError(toMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  }, []);

  const handleSend = useCallback(async () => {
    const question = draft.trim();
    if (!question || thinking) return;
    setError(null);

    const userMsg: ChatMessage = { id: uid(), role: "user", content: question };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setThinking(true);

    try {
      const res = await api.chat(question);
      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        content: res.answer,
        citations: res.citations,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(toMessage(err, "Failed to get an answer."));
      // Roll the user message back so they can edit and retry.
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      setDraft(question);
    } finally {
      setThinking(false);
    }
  }, [draft, thinking]);

  const handleReset = useCallback(async () => {
    if (resetting) return;
    setResetting(true);
    setError(null);
    try {
      await api.resetSession();
      setFiles([]);
      setMessages([]);
      setDraft("");
      // The backend cleared the cookie; touching /session re-issues a new one.
      const session = await api.getSession();
      setMaxFiles(session.max_files);
    } catch (err) {
      setError(toMessage(err, "Failed to reset the session."));
    } finally {
      setResetting(false);
    }
  }, [resetting]);

  return (
    <>
      <Header
        fileCount={files.length}
        maxFiles={maxFiles}
        onReset={handleReset}
        resetting={resetting}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 min-h-0 px-3 sm:px-4 py-3 sm:py-5 flex flex-col">
        {error && (
          <div className="mb-3">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}

        <div className="flex flex-1 min-h-0 flex-col gap-3 sm:gap-4 md:flex-row">
          <div className="md:w-80 md:shrink-0">
            <DocumentsPanel
              files={files}
              maxFiles={maxFiles}
              uploading={uploading}
              onUpload={handleUpload}
              onError={setError}
            />
          </div>
          <div className="flex flex-1 min-h-[60vh] md:min-h-0">
            <ChatPanel
              messages={messages}
              thinking={thinking}
              hasDocuments={files.length > 0}
              draft={draft}
              onDraftChange={setDraft}
              onSend={handleSend}
            />
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-3 text-center text-[11px] text-slate-400">
        Answers come only from your uploaded documents · Your session is private to you
      </footer>
    </>
  );
}

function toMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.detail || fallback;
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}
