
import { FileText, LockKeyhole } from "lucide-react";
// import { FileText, LockKeyhole, Paperclip } from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";

import type { Message, MessageAttachment } from "../types";

interface MessageBubbleProps {
  message: Message;
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function MessageAttachments({
  attachments,
  isAgent = false,
}: {
  attachments: MessageAttachment[];
  isAgent?: boolean;
}) {
  if (attachments.length === 0) return null;

  return (
    <div className="mt-3 space-y-1.5">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${
            isAgent
              ? "border-white/20 bg-white/10"
              : "border-slate-200 bg-white/70"
          }`}
        >
          <FileText size={15} className="shrink-0" />

          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold">
              {attachment.name}
            </p>

            <p className="text-[9px] opacity-70">
              {formatFileSize(attachment.size)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isAgent = message.senderType === "agent";
  const isInternal = message.visibility === "internal";
  const timestamp = formatTimestamp(message.createdAt);

  if (isInternal) {
    return (
      <div
        className="mx-auto w-full max-w-[560px] rounded-xl border border-amber-200 bg-amber-50/80 p-4"
        aria-label="Private internal note"
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LockKeyhole size={14} className="text-amber-700" />

            <span className="text-[11px] font-bold text-amber-800">
              Internal note
            </span>
          </div>

          <time
            dateTime={message.createdAt}
            className="text-[10px] text-amber-700/70"
          >
            {timestamp}
          </time>
        </div>

        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-amber-900">
          {message.body}
        </p>

        <MessageAttachments
          attachments={message.attachments ?? []}
        />

        <p className="mt-3 text-[10px] font-semibold text-amber-700">
          Added by {message.senderName}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex items-end gap-2.5 ${
        isAgent ? "justify-end" : "justify-start"
      }`}
    >
      {!isAgent && (
        <UserAvatar
          name={message.senderName}
          size="default"
          className="size-8 shrink-0"
          fallbackClassName="bg-slate-100 text-[10px] font-bold text-slate-700"
        />
      )}

      <div className="flex max-w-[78%] flex-col gap-1.5">
        <div
          className={`flex items-center gap-2 ${
            isAgent ? "justify-end" : "justify-start"
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-700">
            {message.senderName}
          </span>

          <time
            dateTime={message.createdAt}
            className="text-[10px] text-slate-400"
          >
            {timestamp}
          </time>
        </div>

        <div
          className={`rounded-2xl px-4 py-3 ${
            isAgent
              ? "rounded-br-md bg-indigo-600 text-white"
              : "rounded-bl-md bg-slate-100 text-slate-800"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-xs leading-relaxed">
            {message.body}
          </p>

          <MessageAttachments
            attachments={message.attachments ?? []}
            isAgent={isAgent}
          />
        </div>
      </div>

      {isAgent && (
        <UserAvatar
          name={message.senderName}
          size="default"
          className="size-8 shrink-0"
          fallbackClassName="bg-indigo-100 text-[10px] font-bold text-indigo-700"
        />
      )}
    </div>
  );
}
