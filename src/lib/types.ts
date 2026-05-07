// Mirrors the backend Pydantic schemas. Update both when API changes.

export type FileInfo = {
  file_id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  page_count: number | null;
  chunk_count: number;
  uploaded_at: string;
};

export type SessionInfo = {
  session_id: string;
  files: FileInfo[];
  file_count: number;
  max_files: number;
};

export type UploadResponse = {
  session_id: string;
  files: FileInfo[];
  total_files_in_session: number;
};

export type Citation = {
  index: number;
  file_id: string;
  filename: string;
  location: string;
  chunk_id: string;
};

export type ChatResponse = {
  session_id: string;
  answer: string;
  citations: Citation[];
};

export type ChatMessage =
  | { id: string; role: "user"; content: string }
  | { id: string; role: "assistant"; content: string; citations: Citation[] };
