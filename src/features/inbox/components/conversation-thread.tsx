
import { Mail, MessageCircle, Tag } from "lucide-react";

import type {
  Conversation,
  Customer,
  Message,
} from "../types";

import { MessageBubble } from "./message-bubble";

interface ConversationThreadProps {
  conversation: Conversation;
  customer: Customer;
  messages: Message[];
}

const statusStyles = {
  open: "bg-indigo-50 text-indigo-700",
  pending: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

const statusLabels = {
  open: "Open",
  pending: "Pending",
  resolved: "Resolved",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-rose-50 text-rose-700",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

export function ConversationThread({
  conversation,
  customer,
  messages,
}: ConversationThreadProps) {
  const ChannelIcon =
    conversation.channel === "email" ? Mail : MessageCircle;

  const sortedMessages = [...messages].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
  );

  return (
    <section className="flex min-h-[560px] min-w-0 flex-1 flex-col bg-white">

      {/* Conversation header */}
      <header className="border-b border-slate-100 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-bold leading-relaxed text-slate-900">
              {conversation.subject}
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              {customer.name} · {customer.email}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[conversation.status]}`}
            >
              {statusLabels[conversation.status]}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${priorityStyles[conversation.priority]}`}
            >
              {conversation.priority}
            </span>
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
            <ChannelIcon size={13} />
            {conversation.channel === "email" ? "Email" : "Live chat"}
          </span>

          {conversation.tags.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <Tag size={12} />
              {conversation.tags.join(", ")}
            </span>
          )}
        </div>
      </header>

      {/* Message history */}
      <div
        role="log"
        aria-label={`Messages in ${conversation.subject}`}
        aria-relevant="additions"
        className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {sortedMessages.length > 0 ? (
          <>
            <div className="flex items-center justify-center">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-400">
                {formatDate(sortedMessages[0].createdAt)}
              </span>
            </div>

            {sortedMessages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
              />
            ))}
          </>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <MessageCircle size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No messages yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              This conversation doesn't contain any messages.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
