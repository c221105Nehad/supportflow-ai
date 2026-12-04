import { create } from "zustand";

import {
  CURRENT_AGENT_ID,
  mockAgents,
  mockConversations,
  mockMessages,
} from "../data/mock-data";

import type {
  Conversation,
  ConversationPriority,
  Message,
  MessageSubmission,
  TicketStatus,
} from "../types";

interface InboxStore {
  conversations: Conversation[];
  messages: Message[];
  selectedConversationId: string | null;

  selectConversation: (id: string) => void;

  sendMessage: (payload: MessageSubmission) => void;

  changeStatus: (conversationId: string, status: TicketStatus) => void;

  changePriority: (
    conversationId: string,
    priority: ConversationPriority,
  ) => void;

  assignAgent: (conversationId: string, agentId: string | null) => void;
}

// Select the most recently updated conversation initially.
const initialSelectedId =
  [...mockConversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )[0]?.id ?? null;

// The initially selected conversation is considered read.
const initialConversations = mockConversations.map((conversation) =>
  conversation.id === initialSelectedId
    ? { ...conversation, unreadCount: 0 }
    : { ...conversation },
);

export const useInboxStore = create<InboxStore>((set, get) => ({
  conversations: initialConversations,
  messages: [...mockMessages],
  selectedConversationId: initialSelectedId,

  // Select a conversation and clear its unread count.
  selectConversation: (id) => {
    set((state) => ({
      selectedConversationId: id,

      conversations: state.conversations.map((conversation) =>
        conversation.id === id
          ? { ...conversation, unreadCount: 0 }
          : conversation,
      ),
    }));
  },

  // Add a public reply or internal note.
  sendMessage: (payload) => {
    const state = get();
    const conversationId = state.selectedConversationId;

    if (!conversationId) return;

    const conversationExists = state.conversations.some(
      (conversation) => conversation.id === conversationId,
    );

    const currentAgent = mockAgents.find(
      (agent) => agent.id === CURRENT_AGENT_ID,
    );

    if (!conversationExists || !currentAgent) return;

    const now = new Date().toISOString();

    const newMessage: Message = {
      id: crypto.randomUUID(),
      conversationId,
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

    set((current) => ({
      messages: [...current.messages, newMessage],

      conversations: current.conversations.map((conversation) => {
        if (conversation.id !== conversationId) {
          return conversation;
        }

        return {
          ...conversation,
          updatedAt: now,
          unreadCount: 0,

          status:
            conversation.status === "resolved" &&
            payload.visibility === "public"
              ? "open"
              : conversation.status,

          assigneeId:
            payload.visibility === "public"
              ? (conversation.assigneeId ?? currentAgent.id)
              : conversation.assigneeId,
        };
      }),
    }));
  },

  // Update conversation status.
  changeStatus: (conversationId, status) => {
    set((state) => ({
      conversations: state.conversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              status,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    }));
  },

  // Update conversation priority.
  changePriority: (conversationId, priority) => {
    set((state) => ({
      conversations: state.conversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              priority,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    }));
  },

  // Assign or unassign a conversation.
  assignAgent: (conversationId, agentId) => {
    set((state) => ({
      conversations: state.conversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              assigneeId: agentId,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    }));
  },
}));
