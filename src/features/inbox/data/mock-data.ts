
import type {
  Agent,
  Conversation,
  Customer,
  Message,
} from "../types";

/**
 * CUSTOMERS
 */

export const mockCustomers: Customer[] = [
  {
    id: "customer-001",
    name: "Emily Carter",
    email: "emily.carter@example.com",
    company: "Carter Studio",
    createdAt: "2026-08-14T10:00:00+06:00",
  },
  {
    id: "customer-002",
    name: "Marcus Johnson",
    email: "marcus.johnson@example.com",
    company: "Johnson Creative",
    createdAt: "2026-09-02T11:30:00+06:00",
  },
  {
    id: "customer-003",
    name: "Olivia Chen",
    email: "olivia.chen@example.com",
    company: "Chen Digital",
    createdAt: "2026-09-18T09:15:00+06:00",
  },
  {
    id: "customer-004",
    name: "Noah Williams",
    email: "noah.williams@example.com",
    company: "Williams Tech",
    createdAt: "2026-10-05T14:20:00+06:00",
  },
  {
    id: "customer-005",
    name: "Ava Patel",
    email: "ava.patel@example.com",
    company: "Patel Commerce",
    createdAt: "2026-10-22T16:45:00+06:00",
  },
];

/**
 * SUPPORT AGENTS
 */

export const mockAgents: Agent[] = [
  {
    id: "agent-001",
    name: "Alex Morgan",
    email: "alex@supportflow.example",
    role: "admin",
  },
  {
    id: "agent-002",
    name: "Jamie Lee",
    email: "jamie@supportflow.example",
    role: "agent",
  },
];

/**
 * CONVERSATIONS
 */

export const mockConversations: Conversation[] = [
  {
    id: "conv-1001",
    subject: "Order #2048 hasn't arrived yet",
    customerId: "customer-001",
    assigneeId: "agent-001",
    status: "open",
    priority: "urgent",
    channel: "email",
    tags: ["Delivery", "Orders"],
    unreadCount: 2,
    createdAt: "2026-12-01T09:10:00+06:00",
    updatedAt: "2026-12-01T09:25:00+06:00",
  },
  {
    id: "conv-1002",
    subject: "Unable to update my payment method",
    customerId: "customer-002",
    assigneeId: "agent-002",
    status: "pending",
    priority: "high",
    channel: "chat",
    tags: ["Billing", "Technical issue"],
    unreadCount: 1,
    createdAt: "2026-12-01T10:05:00+06:00",
    updatedAt: "2026-12-01T10:25:00+06:00",
  },
  {
    id: "conv-1003",
    subject: "Question about the Pro plan",
    customerId: "customer-003",
    assigneeId: null,
    status: "open",
    priority: "normal",
    channel: "email",
    tags: ["Subscription", "Pricing"],
    unreadCount: 3,
    createdAt: "2026-12-01T10:35:00+06:00",
    updatedAt: "2026-12-01T10:45:00+06:00",
  },
  {
    id: "conv-1004",
    subject: "Thanks for resolving the login issue",
    customerId: "customer-004",
    assigneeId: "agent-001",
    status: "resolved",
    priority: "low",
    channel: "chat",
    tags: ["Login", "Account"],
    unreadCount: 0,
    createdAt: "2026-12-01T08:00:00+06:00",
    updatedAt: "2026-12-01T08:30:00+06:00",
  },
  {
    id: "conv-1005",
    subject: "Request to update billing address",
    customerId: "customer-005",
    assigneeId: "agent-001",
    status: "open",
    priority: "normal",
    channel: "email",
    tags: ["Billing", "Account"],
    unreadCount: 0,
    createdAt: "2026-12-01T11:00:00+06:00",
    updatedAt: "2026-12-01T11:15:00+06:00",
  },
];

/**
 * MESSAGES
 */

export const mockMessages: Message[] = [
  // Conversation 1001

  {
    id: "msg-001",
    conversationId: "conv-1001",
    senderId: "customer-001",
    senderType: "customer",
    senderName: "Emily Carter",
    body: "Hi, my order #2048 was supposed to arrive yesterday, but I still haven't received it. Could you help me?",
    visibility: "public",
    createdAt: "2026-12-01T09:10:00+06:00",
  },
  {
    id: "msg-002",
    conversationId: "conv-1001",
    senderId: "agent-001",
    senderType: "agent",
    senderName: "Alex Morgan",
    body: "Hi Emily! I'm sorry about the delay. Let me check the shipment status for you.",
    visibility: "public",
    createdAt: "2026-12-01T09:18:00+06:00",
  },
  {
    id: "msg-003",
    conversationId: "conv-1001",
    senderId: "agent-001",
    senderType: "agent",
    senderName: "Alex Morgan",
    body: "Check the carrier tracking information before sending another update.",
    visibility: "internal",
    createdAt: "2026-12-01T09:21:00+06:00",
  },
  {
    id: "msg-004",
    conversationId: "conv-1001",
    senderId: "customer-001",
    senderType: "customer",
    senderName: "Emily Carter",
    body: "Thank you! Please let me know as soon as you find anything.",
    visibility: "public",
    createdAt: "2026-12-01T09:25:00+06:00",
  },

  // Conversation 1002

  {
    id: "msg-005",
    conversationId: "conv-1002",
    senderId: "customer-002",
    senderType: "customer",
    senderName: "Marcus Johnson",
    body: "I'm trying to update my payment method, but the save button keeps giving me an unexpected error.",
    visibility: "public",
    createdAt: "2026-12-01T10:05:00+06:00",
  },
  {
    id: "msg-006",
    conversationId: "conv-1002",
    senderId: "agent-002",
    senderType: "agent",
    senderName: "Jamie Lee",
    body: "Sorry about that, Marcus. Could you tell me which browser you're using?",
    visibility: "public",
    createdAt: "2026-12-01T10:15:00+06:00",
  },
  {
    id: "msg-007",
    conversationId: "conv-1002",
    senderId: "customer-002",
    senderType: "customer",
    senderName: "Marcus Johnson",
    body: "I'm using Chrome on Windows 11. I tried refreshing too, but the issue is still there.",
    visibility: "public",
    createdAt: "2026-12-01T10:25:00+06:00",
  },

  // Conversation 1003

  {
    id: "msg-008",
    conversationId: "conv-1003",
    senderId: "customer-003",
    senderType: "customer",
    senderName: "Olivia Chen",
    body: "Does the Pro subscription include priority customer support?",
    visibility: "public",
    createdAt: "2026-12-01T10:35:00+06:00",
  },
  {
    id: "msg-009",
    conversationId: "conv-1003",
    senderId: "agent-001",
    senderType: "agent",
    senderName: "Alex Morgan",
    body: "Absolutely! Pro customers receive priority support. I can also share our plan comparison if you'd like.",
    visibility: "public",
    createdAt: "2026-12-01T10:45:00+06:00",
  },

  // Conversation 1004

  {
    id: "msg-010",
    conversationId: "conv-1004",
    senderId: "customer-004",
    senderType: "customer",
    senderName: "Noah Williams",
    body: "I couldn't log into my account earlier today.",
    visibility: "public",
    createdAt: "2026-12-01T08:00:00+06:00",
  },
  {
    id: "msg-011",
    conversationId: "conv-1004",
    senderId: "agent-001",
    senderType: "agent",
    senderName: "Alex Morgan",
    body: "I've helped reset your login session. Please try signing in again.",
    visibility: "public",
    createdAt: "2026-12-01T08:20:00+06:00",
  },
  {
    id: "msg-012",
    conversationId: "conv-1004",
    senderId: "customer-004",
    senderType: "customer",
    senderName: "Noah Williams",
    body: "That fixed it. Thanks for your help!",
    visibility: "public",
    createdAt: "2026-12-01T08:30:00+06:00",
  },

  // Conversation 1005

  {
    id: "msg-013",
    conversationId: "conv-1005",
    senderId: "customer-005",
    senderType: "customer",
    senderName: "Ava Patel",
    body: "I'd like to update the billing address associated with my account. Can you help me with that?",
    visibility: "public",
    createdAt: "2026-12-01T11:00:00+06:00",
  },
  {
    id: "msg-014",
    conversationId: "conv-1005",
    senderId: "agent-001",
    senderType: "agent",
    senderName: "Alex Morgan",
    body: "Of course, Ava. I can guide you through updating your billing information.",
    visibility: "public",
    createdAt: "2026-12-01T11:15:00+06:00",
  },
];


/**
 * Currently authenticated demonstration agent.
 * This will eventually come from authentication.
 */
export const CURRENT_AGENT_ID = "agent-001";