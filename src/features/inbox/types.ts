
/**
 * Legacy status type.
 * Temporarily retained for the existing inbox overview.
 */
export type ConversationStatus =
  | "Needs reply"
  | "Open"
  | "Resolved";

/**
 * Core conversation types.
 */

export type TicketStatus =
  | "open"
  | "pending"
  | "resolved";

export type ConversationPriority =
  | "low"
  | "normal"
  | "high"
  | "urgent";

export type ConversationChannel =
  | "email"
  | "chat";

/**
 * Customer information.
 */

export interface Customer {
  id: string;
  name: string;
  email: string;
  company?: string;
  avatarUrl?: string;
  createdAt: string;
}

/**
 * Support team member.
 */

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: "admin" | "agent";
  avatarUrl?: string;
}

/**
 * Message attachments.
 */

export interface MessageAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
}

/**
 * Conversation message.
 */

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: "customer" | "agent";
  senderName: string;
  body: string;
  visibility: "public" | "internal";
  createdAt: string;
  attachments?: MessageAttachment[];
}

/**
 * Customer support conversation.
 */

export interface Conversation {
  id: string;
  subject: string;
  customerId: string;
  assigneeId: string | null;
  status: TicketStatus;
  priority: ConversationPriority;
  channel: ConversationChannel;
  tags: string[];
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MessageSubmission {
  body: string;
  visibility: "public" | "internal";
  attachments: File[];
}