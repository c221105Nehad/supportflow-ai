
import { useMemo, useState } from "react";
import { CheckCircle2, Inbox, Users } from "lucide-react";

import { ConversationList } from "../components/conversation-list";
import { ConversationThread } from "../components/conversation-thread";
import { CustomerDetailsPanel } from "../components/customer-details-panel";

import {
  mockAgents,
  mockCustomers,
} from "../data/mock-data";

import { useInboxStore } from "../store/inbox-store";

import type {
  ConversationPriority,
  TicketStatus,
} from "../types";

import type { MessageComposerPayload } from "../components/reply-composer";

type MobileView = "list" | "thread" | "details";

export function InboxPage() {
  // Read global application state.
  const conversations = useInboxStore(
    (state) => state.conversations
  );

  const messages = useInboxStore(
    (state) => state.messages
  );

  const selectedConversationId = useInboxStore(
    (state) => state.selectedConversationId
  );

  // Retrieve global actions.
  const selectConversation = useInboxStore(
    (state) => state.selectConversation
  );

  const sendMessage = useInboxStore(
    (state) => state.sendMessage
  );

  const changeStatus = useInboxStore(
    (state) => state.changeStatus
  );

  const changePriority = useInboxStore(
    (state) => state.changePriority
  );

  const assignAgent = useInboxStore(
    (state) => state.assignAgent
  );

  // Local navigation state.
  const [mobileView, setMobileView] =
    useState<MobileView>("list");

  // Resolve selected conversation.
  const selectedConversation = conversations.find(
    (conversation) =>
      conversation.id === selectedConversationId
  ) ?? null;

  const selectedCustomer = selectedConversation
    ? mockCustomers.find(
        (customer) =>
          customer.id === selectedConversation.customerId
      ) ?? null
    : null;

  const selectedAssignee =
    selectedConversation?.assigneeId
      ? mockAgents.find(
          (agent) =>
            agent.id === selectedConversation.assigneeId
        ) ?? null
      : null;

  // Retrieve selected conversation messages.
  const selectedMessages = useMemo(
    () =>
      selectedConversationId
        ? messages.filter(
            (message) =>
              message.conversationId === selectedConversationId
          )
        : [],
    [messages, selectedConversationId]
  );

  function handleSelectConversation(conversationId: string) {
    selectConversation(conversationId);
    setMobileView("thread");
  }

  function handleSendMessage(payload: MessageComposerPayload) {
    sendMessage(payload);
  }

  function handleStatusChange(status: TicketStatus) {
    if (!selectedConversationId) return;

    changeStatus(selectedConversationId, status);
  }

  function handlePriorityChange(priority: ConversationPriority) {
    if (!selectedConversationId) return;

    changePriority(selectedConversationId, priority);
  }

  function handleAssigneeChange(agentId: string | null) {
    if (!selectedConversationId) return;

    assignAgent(selectedConversationId, agentId);
  }

  return (
    <div className="space-y-5">

      {/* Page introduction */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            WORKSPACE ACTIVE
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Inbox
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage customer conversations and deliver better support.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Inbox size={15} />
            {conversations.filter(
              (item) => item.status !== "resolved"
            ).length} active
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Users size={15} />
            {mockAgents.length} agents
          </span>

          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={15} />
            {conversations.filter(
              (item) => item.status === "resolved"
            ).length} resolved
          </span>
        </div>
      </div>

      {/* Three-panel inbox */}
      <div className="flex min-h-[680px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:h-[calc(100dvh-260px)] xl:min-h-[520px] xl:flex-row">

        {/* Conversation list */}
        <div
          className={`min-w-0 ${
            mobileView === "list" ? "flex" : "hidden"
          } xl:flex`}
        >
          <ConversationList
            conversations={conversations}
            customers={mockCustomers}
            messages={messages}
            selectedConversationId={selectedConversationId}
            onSelectConversation={handleSelectConversation}
          />
        </div>

        {/* Conversation thread */}
        <div
          className={`min-w-0 flex-1 ${
            mobileView === "thread" ? "flex" : "hidden"
          } xl:flex`}
        >
          {selectedConversation && selectedCustomer ? (
            <ConversationThread
              conversation={selectedConversation}
              customer={selectedCustomer}
              messages={selectedMessages}
              onSend={handleSendMessage}
              onStatusChange={handleStatusChange}
              onPriorityChange={handlePriorityChange}
              onBack={() => setMobileView("list")}
              onShowCustomer={() => setMobileView("details")}
            />
          ) : (
            <div className="flex min-h-[560px] flex-1 items-center justify-center text-sm text-slate-400">
              Select a conversation to get started.
            </div>
          )}
        </div>

        {/* Customer details */}
        <div
          className={`min-w-0 ${
            mobileView === "details" ? "flex" : "hidden"
          } xl:flex`}
        >
          {selectedConversation && selectedCustomer ? (
            <CustomerDetailsPanel
              customer={selectedCustomer}
              conversation={selectedConversation}
              assignee={selectedAssignee}
              onBack={() => setMobileView("thread")}
              agents={mockAgents}
              onAssigneeChange={handleAssigneeChange}
            />
          ) : null}
        </div>

      </div>
    </div>
  );
}
