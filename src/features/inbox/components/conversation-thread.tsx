
import {
  ArrowLeft,
  Mail,
  MessageCircle,
  UserRound,
} from "lucide-react";

import type {
  Conversation,
  ConversationPriority,
  Customer,
  Message,
  TicketStatus,
} from "../types";

import {
  ReplyComposer,
  type MessageComposerPayload,
} from "./reply-composer";

import { MessageBubble } from "./message-bubble";

interface ConversationThreadProps {
  conversation: Conversation;
  customer: Customer;
  messages: Message[];
  onSend: (payload: MessageComposerPayload) => void;
  onStatusChange: (status: TicketStatus) => void;
  onPriorityChange: (priority: ConversationPriority) => void;
  onBack: () => void;
  onShowCustomer: () => void;
}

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
  onSend,
  onStatusChange,
  onPriorityChange,
  onBack,
  onShowCustomer,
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
      <header className="border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">

          <div className="flex min-w-0 items-start gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to conversations"
              className="mt-0.5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 xl:hidden"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-relaxed text-slate-900">
                {conversation.subject}
              </h2>

              <p className="mt-1 truncate text-[11px] text-slate-400">
                {customer.name} · {customer.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onShowCustomer}
            aria-label="View customer details"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 xl:hidden"
          >
            <UserRound size={16} />
          </button>
        </div>

        {/* Conversation metadata and controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <ChannelIcon size={13} />
              {conversation.channel === "email" ? "Email" : "Live chat"}
            </span>

            <span className="text-[10px] text-slate-400">
              {conversation.tags.join(" · ")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <select
              value={conversation.status}
              onChange={(event) =>
                onStatusChange(event.target.value as TicketStatus)
              }
              aria-label="Change conversation status"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-semibold capitalize text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>

            <select
              value={conversation.priority}
              onChange={(event) =>
                onPriorityChange(
                  event.target.value as ConversationPriority
                )
              }
              aria-label="Change conversation priority"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-semibold capitalize text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="low">Low priority</option>
              <option value="normal">Normal priority</option>
              <option value="high">High priority</option>
              <option value="urgent">Urgent priority</option>
            </select>

          </div>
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
              Start the conversation by sending a reply.
            </p>
          </div>
        )}
      </div>

      {/* Reply composer */}
      <ReplyComposer onSend={onSend} />

    </section>
  );
}
