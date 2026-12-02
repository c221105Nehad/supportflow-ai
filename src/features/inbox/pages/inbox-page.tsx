import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Inbox, Users } from "lucide-react";

import { ConversationList } from "../components/conversation-list";
import { ConversationThread } from "../components/conversation-thread";
import { CustomerDetailsPanel } from "../components/customer-details-panel";

import {
  mockAgents,
  mockConversations,
  mockCustomers,
  mockMessages,
} from "../data/mock-data";

import type {
  Conversation,
  ConversationPriority,
  Message,
  TicketStatus,
} from "../types";

import type { MessageComposerPayload } from "../components/reply-composer";

type MobileView = "list" | "thread" | "details";

export function InboxPage() {
  // Application data
  const [conversations, setConversations] = useState<Conversation[]>(() => [
    ...mockConversations,
  ]);

  const [messages, setMessages] = useState<Message[]>(() => [...mockMessages]);

  // Selected conversation
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(mockConversations[0]?.id ?? null);

  // Mobile navigation
  const [mobileView, setMobileView] = useState<MobileView>("list");

  // Lookup maps
  const customerById = useMemo(
    () => new Map(mockCustomers.map((customer) => [customer.id, customer])),
    [],
  );

  const agentById = useMemo(
    () => new Map(mockAgents.map((agent) => [agent.id, agent])),
    [],
  );

  // Derived selected conversation
  const selectedConversation =
    conversations.find(
      (conversation) => conversation.id === selectedConversationId,
    ) ?? null;

  const selectedCustomer = selectedConversation
    ? (customerById.get(selectedConversation.customerId) ?? null)
    : null;

  const selectedAssignee = selectedConversation?.assigneeId
    ? (agentById.get(selectedConversation.assigneeId) ?? null)
    : null;

  const selectedMessages = useMemo(
    () =>
      selectedConversationId
        ? messages.filter(
            (message) => message.conversationId === selectedConversationId,
          )
        : [],
    [messages, selectedConversationId],
  );

  // Mark selected conversation as read.
  useEffect(() => {
    if (!selectedConversationId) return;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversationId
          ? { ...conversation, unreadCount: 0 }
          : conversation,
      ),
    );
  }, [selectedConversationId]);

  // Select a conversation from the list.
  function handleSelectConversation(conversationId: string) {
    setSelectedConversationId(conversationId);
    setMobileView("thread");
  }

  // Send a public reply or internal note.
  function handleSendMessage(payload: MessageComposerPayload) {
    if (!selectedConversation) return;

    const currentAgent = mockAgents[0];

    const now = new Date().toISOString();

    const newMessage: Message = {
      id: crypto.randomUUID(),
      conversationId: selectedConversation.id,
      senderId: currentAgent.id,
      senderType: "agent",
      senderName: currentAgent.name,
      body: payload.body,
      visibility: payload.visibility,
      createdAt: now,
      attachments: payload.attachments.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
      })),
    };

    setMessages((current) => [...current, newMessage]);

    setConversations((current) =>
      current.map((conversation) => {
        if (conversation.id !== selectedConversation.id) {
          return conversation;
        }

        return {
          ...conversation,
          updatedAt: now,
          unreadCount: 0,

          // Public replies reopen resolved conversations.
          status:
            conversation.status === "resolved" &&
            payload.visibility === "public"
              ? "open"
              : conversation.status,

          // Automatically assign unassigned conversations
          // when an agent replies publicly.
          assigneeId:
            payload.visibility === "public"
              ? (conversation.assigneeId ?? currentAgent.id)
              : conversation.assigneeId,
        };
      }),
    );
  }

  // Update conversation status.
  function handleStatusChange(status: TicketStatus) {
    if (!selectedConversation) return;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              status,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    );
  }

  // Update conversation priority.
  function handlePriorityChange(priority: ConversationPriority) {
    if (!selectedConversation) return;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              priority,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    );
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
            {
              conversations.filter((item) => item.status !== "resolved").length
            }{" "}
            active
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Users size={15} />
            {mockAgents.length} agents
          </span>

          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={15} />
            {
              conversations.filter((item) => item.status === "resolved").length
            }{" "}
            resolved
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
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
