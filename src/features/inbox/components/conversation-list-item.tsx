
import { Mail, MessageCircle } from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";

import type {
  Conversation,
  Customer,
  Message,
  TicketStatus,
} from "../types";

interface ConversationListItemProps {
  conversation: Conversation;
  customer: Customer;
  lastMessage?: Message;
  selected: boolean;
  onSelect: (conversationId: string) => void;
}

const statusStyles: Record<TicketStatus, string> = {
  open: "bg-indigo-50 text-indigo-700",
  pending: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

const statusLabels: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Pending",
  resolved: "Resolved",
};

const priorityColors = {
  low: "bg-slate-300",
  normal: "bg-slate-400",
  high: "bg-orange-500",
  urgent: "bg-rose-500",
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ConversationListItem({
  conversation,
  customer,
  lastMessage,
  selected,
  onSelect,
}: ConversationListItemProps) {
  const ChannelIcon =
    conversation.channel === "email" ? Mail : MessageCircle;

  const preview = lastMessage
    ? `${lastMessage.visibility === "internal" ? "Internal note: " : ""}${lastMessage.body}`
    : "No messages yet";

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      aria-pressed={selected}
      className={`w-full border-b border-slate-100 p-4 text-left transition-colors ${
        selected
          ? "bg-indigo-50/70"
          : "bg-white hover:bg-slate-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          name={customer.name}
          size="default"
          className="size-10 shrink-0"
          fallbackClassName="bg-slate-100 text-xs font-bold text-slate-700"
        />

        <div className="min-w-0 flex-1">
          {/* Customer and activity */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`truncate text-xs ${
                conversation.unreadCount > 0
                  ? "font-bold text-slate-900"
                  : "font-semibold text-slate-700"
              }`}
            >
              {customer.name}
            </span>

            <span className="shrink-0 text-[10px] text-slate-400">
              {formatTime(conversation.updatedAt)}
            </span>
          </div>

          {/* Subject */}
          <p className="mt-1 truncate text-xs font-medium text-slate-700">
            {conversation.subject}
          </p>

          {/* Latest message */}
          <p className="mt-1 truncate text-[11px] text-slate-400">
            {preview}
          </p>

          {/* Status and metadata */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`size-1.5 shrink-0 rounded-full ${priorityColors[conversation.priority]}`}
                title={`${conversation.priority} priority`}
              />

              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${statusStyles[conversation.status]}`}
              >
                {statusLabels[conversation.status]}
              </span>

              <ChannelIcon
                size={12}
                className="shrink-0 text-slate-400"
              />
            </div>

            {conversation.unreadCount > 0 && (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
                {conversation.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
