
import { useMemo, useState } from "react";
import { Inbox, Search } from "lucide-react";

import { Input } from "@/components/ui/input";

import type {
  Conversation,
  Customer,
  Message,
  TicketStatus,
} from "../types";

import { ConversationListItem } from "./conversation-list-item";

interface ConversationListProps {
  conversations: Conversation[];
  customers: Customer[];
  messages: Message[];
  selectedConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
}

type StatusFilter = "all" | TicketStatus;

const filters: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Pending", value: "pending" },
  { label: "Resolved", value: "resolved" },
];

export function ConversationList({
  conversations,
  customers,
  messages,
  selectedConversationId,
  onSelectConversation,
}: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  // Customer lookup by ID.
  const customerById = useMemo(
    () =>
      new Map(
        customers.map((customer) => [customer.id, customer])
      ),
    [customers]
  );

  // Latest message lookup by conversation ID.
  const latestMessageByConversation = useMemo(() => {
    const latest = new Map<string, Message>();

    for (const message of messages) {
      const previous = latest.get(message.conversationId);

      if (
        !previous ||
        new Date(message.createdAt).getTime() >
          new Date(previous.createdAt).getTime()
      ) {
        latest.set(message.conversationId, message);
      }
    }

    return latest;
  }, [messages]);

  // Search, filter, and sort conversations.
  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return conversations
      .filter((conversation) => {
        const customer = customerById.get(conversation.customerId);

        const latestMessage = latestMessageByConversation.get(
          conversation.id
        );

        const matchesStatus =
          statusFilter === "all" ||
          conversation.status === statusFilter;

        const searchableText = [
          conversation.subject,
          customer?.name,
          customer?.email,
          latestMessage?.body,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch = searchableText.includes(query);

        return matchesStatus && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      );
  }, [
    conversations,
    customerById,
    latestMessageByConversation,
    searchQuery,
    statusFilter,
  ]);

  return (
    <aside className="flex min-h-[560px] w-full flex-col border border-slate-200 bg-white xl:min-h-0 xl:w-[330px] xl:shrink-0 xl:border-b-0 xl:border-r">

      {/* Header */}
      <div className="space-y-4 border-b border-slate-100 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox size={17} className="text-indigo-600" />

            <h2 className="text-sm font-bold text-slate-900">
              Conversations
            </h2>
          </div>

          <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
            {conversations.length} total
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="h-9 border-slate-200 bg-slate-50 pl-9 text-xs focus-visible:bg-white"
          />
        </div>

        {/* Status filters */}
        <div className="flex gap-1 overflow-x-auto">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              aria-pressed={statusFilter === filter.value}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
                statusFilter === filter.value
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation items */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {filteredConversations.length > 0 ? (
          filteredConversations.map((conversation) => {
            const customer = customerById.get(
              conversation.customerId
            );

            // Skip records with missing customer references.
            if (!customer) return null;

            return (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                customer={customer}
                lastMessage={latestMessageByConversation.get(
                  conversation.id
                )}
                selected={
                  selectedConversationId === conversation.id
                }
                onSelect={onSelectConversation}
              />
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <Inbox size={24} className="mb-3 text-slate-300" />

            <p className="text-sm font-semibold text-slate-700">
              No conversations found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Try another search or status filter.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3">
        <p className="text-[10px] text-slate-400">
          Showing {filteredConversations.length} of{" "}
          {conversations.length} conversations
        </p>
      </div>
    </aside>
  );
}
