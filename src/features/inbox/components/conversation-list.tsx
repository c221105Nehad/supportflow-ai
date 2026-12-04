
import { useMemo, useState } from "react";
import {
  Inbox,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { Input } from "@/components/ui/input";

import { CURRENT_AGENT_ID } from "../data/mock-data";

import type {
  Conversation,
  ConversationPriority,
  Customer,
  Message,
  TicketStatus,
} from "../types";

import { ConversationListItem } from "./conversation-list-item";

type StatusFilter = "all" | TicketStatus;
type AssignmentFilter = "all" | "mine" | "unassigned";
type PriorityFilter = "all" | ConversationPriority;
type SortOption = "newest" | "oldest" | "priority";

interface ConversationListProps {
  conversations: Conversation[];
  customers: Customer[];
  messages: Message[];
  selectedConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
}

const filters: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Pending", value: "pending" },
  { label: "Resolved", value: "resolved" },
];

const priorityRank: Record<ConversationPriority, number> = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

const selectClassName =
  "h-8 min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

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

  const [assignmentFilter, setAssignmentFilter] =
    useState<AssignmentFilter>("all");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("all");

  const [sortOption, setSortOption] =
    useState<SortOption>("newest");

  const [unreadOnly, setUnreadOnly] = useState(false);

  // Customer lookup by ID.
  const customerById = useMemo(
    () =>
      new Map(
        customers.map((customer) => [customer.id, customer])
      ),
    [customers]
  );

  // Find the latest message for each conversation.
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

  // Apply all filters and sorting rules.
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

        const matchesAssignment =
          assignmentFilter === "all" ||
          (assignmentFilter === "mine" &&
            conversation.assigneeId === CURRENT_AGENT_ID) ||
          (assignmentFilter === "unassigned" &&
            conversation.assigneeId === null);

        const matchesPriority =
          priorityFilter === "all" ||
          conversation.priority === priorityFilter;

        const matchesUnread =
          !unreadOnly || conversation.unreadCount > 0;

        const searchableText = [
          conversation.subject,
          customer?.name,
          customer?.email,
          latestMessage?.body,
          ...conversation.tags,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          searchableText.includes(query);

        return (
          matchesStatus &&
          matchesAssignment &&
          matchesPriority &&
          matchesUnread &&
          matchesSearch
        );
      })
      .sort((a, b) => {
        if (sortOption === "oldest") {
          return (
            new Date(a.updatedAt).getTime() -
            new Date(b.updatedAt).getTime()
          );
        }

        if (sortOption === "priority") {
          const priorityDifference =
            priorityRank[b.priority] -
            priorityRank[a.priority];

          if (priorityDifference !== 0) {
            return priorityDifference;
          }
        }

        // Default: newest activity first.
        return (
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
        );
      });
  }, [
    conversations,
    customerById,
    latestMessageByConversation,
    searchQuery,
    statusFilter,
    assignmentFilter,
    priorityFilter,
    sortOption,
    unreadOnly,
  ]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    assignmentFilter !== "all" ||
    priorityFilter !== "all" ||
    unreadOnly ||
    sortOption !== "newest";

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setAssignmentFilter("all");
    setPriorityFilter("all");
    setSortOption("newest");
    setUnreadOnly(false);
  }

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

        {/* Advanced filters */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <SlidersHorizontal size={13} />
            Advanced filters
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={assignmentFilter}
              onChange={(event) =>
                setAssignmentFilter(
                  event.target.value as AssignmentFilter
                )
              }
              aria-label="Filter by assignment"
              className={selectClassName}
            >
              <option value="all">All assignments</option>
              <option value="mine">Assigned to me</option>
              <option value="unassigned">Unassigned</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(
                  event.target.value as PriorityFilter
                )
              }
              aria-label="Filter by priority"
              className={selectClassName}
            >
              <option value="all">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setUnreadOnly((current) => !current)}
              aria-pressed={unreadOnly}
              className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
                unreadOnly
                  ? "bg-indigo-50 text-indigo-700"
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100"
              }`}
            >
              Unread only
            </button>

            <select
              value={sortOption}
              onChange={(event) =>
                setSortOption(event.target.value as SortOption)
              }
              aria-label="Sort conversations"
              className={selectClassName}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Highest priority</option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Conversation items */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {filteredConversations.length > 0 ? (
          filteredConversations.map((conversation) => {
            const customer = customerById.get(
              conversation.customerId
            );

            // Ignore records with missing customer references.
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
              Try changing your search or filters.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Clear all filters
              </button>
            )}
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
