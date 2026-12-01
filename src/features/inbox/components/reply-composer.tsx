
import { useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";

import {
  FileText,
  LockKeyhole,
  MessageSquareText,
  Paperclip,
  Send,
  X,
} from "lucide-react";

type ComposerMode = "reply" | "note";

export interface MessageComposerPayload {
  body: string;
  visibility: "public" | "internal";
  attachments: File[];
}

interface ReplyComposerProps {
  onSend: (payload: MessageComposerPayload) => void;
  disabled?: boolean;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ReplyComposer({
  onSend,
  disabled = false,
}: ReplyComposerProps) {
  const [mode, setMode] = useState<ComposerMode>("reply");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const isNote = mode === "note";
  const canSend = message.trim().length > 0 && !disabled;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const body = message.trim();

    if (!body || disabled) return;

    onSend({
      body,
      visibility: isNote ? "internal" : "public",
      attachments,
    });

    setMessage("");
    setAttachments([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);

    setAttachments((current) => [
      ...current,
      ...selectedFiles,
    ]);

    // Allow selecting the same file again later.
    event.target.value = "";
  }

  function removeAttachment(index: number) {
    setAttachments((current) =>
      current.filter((_, currentIndex) => currentIndex !== index)
    );
  }

  return (
    <section
      className={`border-t p-4 ${
        isNote
          ? "border-amber-200 bg-amber-50/40"
          : "border-slate-100 bg-white"
      }`}
    >
      {/* Composer mode selector */}
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("reply")}
          aria-pressed={!isNote}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            !isNote
              ? "bg-indigo-50 text-indigo-700"
              : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          }`}
        >
          <MessageSquareText size={14} />
          Reply
        </button>

        <button
          type="button"
          onClick={() => setMode("note")}
          aria-pressed={isNote}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            isNote
              ? "bg-amber-100 text-amber-800"
              : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          }`}
        >
          <LockKeyhole size={13} />
          Internal note
        </button>
      </div>

      {/* Message form */}
      <form ref={formRef} onSubmit={handleSubmit}>
        <div
          className={`overflow-hidden rounded-xl border transition-colors ${
            isNote
              ? "border-amber-200 bg-white focus-within:border-amber-400"
              : "border-slate-200 bg-slate-50 focus-within:border-indigo-300 focus-within:bg-white"
          }`}
        >
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-label={isNote ? "Write an internal note" : "Write a reply"}
            placeholder={
              disabled
                ? "This conversation is currently unavailable."
                : isNote
                  ? "Write a private note for your team..."
                  : "Write a reply to the customer..."
            }
            rows={3}
            className="max-h-40 min-h-24 w-full resize-y bg-transparent px-4 py-3 text-xs leading-relaxed text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50"
          />

          {/* Selected attachments */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pb-3">
              {attachments.map((file, index) => (
                <div
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  <FileText
                    size={14}
                    className="shrink-0 text-slate-400"
                  />

                  <div className="min-w-0">
                    <p className="max-w-36 truncate text-[10px] font-semibold text-slate-700">
                      {file.name}
                    </p>

                    <p className="text-[9px] text-slate-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    aria-label={`Remove ${file.name}`}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Composer toolbar */}
          <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.csv"
                onChange={handleFileSelection}
                disabled={disabled}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
                aria-label="Attach files"
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Paperclip size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-[10px] text-slate-400 sm:block">
                Enter to send · Shift + Enter for new line
              </span>

              <button
                type="submit"
                disabled={!canSend}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[11px] font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  isNote
                    ? "bg-amber-700 hover:bg-amber-800"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                <Send size={13} />

                {isNote ? "Add note" : "Send reply"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Privacy indicator */}
      <div className="mt-2 flex items-center gap-1.5">
        {isNote ? (
          <>
            <LockKeyhole size={11} className="text-amber-700" />
            <p className="text-[10px] font-medium text-amber-700">
              Only your support team can see this note.
            </p>
          </>
        ) : (
          <>
            <MessageSquareText size={11} className="text-slate-400" />
            <p className="text-[10px] text-slate-400">
              Your reply will be visible to the customer.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
