
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Conversation =
  Database["public"]["Tables"]["conversations"]["Row"];

type Customer =
  Database["public"]["Tables"]["customers"]["Row"];

type Message =
  Database["public"]["Tables"]["messages"]["Row"];

type ConversationStatus =
  Database["public"]["Enums"]["ticket_status"];

type ConversationPriority =
  Database["public"]["Enums"]["conversation_priority"];

export interface ConversationSummary {
  conversation: Conversation;
  customer: Customer | null;
  latestMessage: Message | null;
}

/**
 * Retrieve conversations belonging to a workspace,
 * together with their customer and latest message.
 */
export async function getWorkspaceConversations(
  workspaceId: string,
): Promise<ConversationSummary[]> {
  if (!workspaceId) {
    throw new Error("A workspace ID is required.");
  }

  const { data: conversations, error: conversationError } =
    await supabase
      .from("conversations")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false })
      .limit(100);

  if (conversationError) {
    throw conversationError;
  }

  if (!conversations || conversations.length === 0) {
    return [];
  }

  const customerIds = [
    ...new Set(conversations.map((item) => item.customer_id)),
  ];

  const conversationIds = conversations.map((item) => item.id);

  const [customerResult, messageResult] = await Promise.all([
    supabase
      .from("customers")
      .select("*")
      .eq("workspace_id", workspaceId)
      .in("id", customerIds),

    supabase
      .from("messages")
      .select("*")
      .eq("workspace_id", workspaceId)
      .in("conversation_id", conversationIds)
      .order("created_at", { ascending: false }),
  ]);

  if (customerResult.error) {
    throw customerResult.error;
  }

  if (messageResult.error) {
    throw messageResult.error;
  }

  const customersById = new Map(
    (customerResult.data ?? []).map((customer) => [
      customer.id,
      customer,
    ]),
  );

  const latestMessagesByConversation = new Map<string, Message>();

  for (const message of messageResult.data ?? []) {
    if (!latestMessagesByConversation.has(message.conversation_id)) {
      latestMessagesByConversation.set(
        message.conversation_id,
        message,
      );
    }
  }

  return conversations.map((conversation) => ({
    conversation,
    customer:
      customersById.get(conversation.customer_id) ?? null,
    latestMessage:
      latestMessagesByConversation.get(conversation.id) ?? null,
  }));
}

/**
 * Update conversation status.
 */
export async function updateConversationStatus(
  workspaceId: string,
  conversationId: string,
  status: ConversationStatus,
): Promise<Conversation> {
  const { data, error } = await supabase
    .from("conversations")
    .update({ status })
    .eq("workspace_id", workspaceId)
    .eq("id", conversationId)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Update conversation priority.
 */
export async function updateConversationPriority(
  workspaceId: string,
  conversationId: string,
  priority: ConversationPriority,
): Promise<Conversation> {
  const { data, error } = await supabase
    .from("conversations")
    .update({ priority })
    .eq("workspace_id", workspaceId)
    .eq("id", conversationId)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Assign a conversation to a workspace member.
 * Membership is verified before updating the assignment.
 */
export async function assignConversation(
  workspaceId: string,
  conversationId: string,
  assigneeId: string | null,
): Promise<Conversation> {
  if (assigneeId) {
    const { data: membership, error: membershipError } =
      await supabase
        .from("workspace_members")
        .select("user_id")
        .eq("workspace_id", workspaceId)
        .eq("user_id", assigneeId)
        .maybeSingle();

    if (membershipError) {
      throw membershipError;
    }

    if (!membership) {
      throw new Error(
        "The selected agent is not a member of this workspace.",
      );
    }
  }

  const { data, error } = await supabase
    .from("conversations")
    .update({ assignee_id: assigneeId })
    .eq("workspace_id", workspaceId)
    .eq("id", conversationId)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
