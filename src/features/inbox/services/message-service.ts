
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Message =
  Database["public"]["Tables"]["messages"]["Row"];

type MessageVisibility =
  Database["public"]["Enums"]["message_visibility"];

/**
 * Retrieve the messages belonging to a conversation.
 */
export async function getConversationMessages(
  workspaceId: string,
  conversationId: string,
): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

/**
 * Send a message as the currently authenticated agent.
 */
export async function sendAgentMessage(args: {
  workspaceId: string;
  conversationId: string;
  body: string;
  visibility: MessageVisibility;
}): Promise<Message> {
  const body = args.body.trim();

  if (!body) {
    throw new Error("Message body cannot be empty.");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw authError;
  }

  if (!user) {
    throw new Error("You must be signed in to send messages.");
  }

  const metadataName = user.user_metadata?.full_name;

  const senderName =
    typeof metadataName === "string" && metadataName.trim()
      ? metadataName.trim()
      : user.email?.split("@")[0] ?? "Support agent";

  const insertData: Database["public"]["Tables"]["messages"]["Insert"] = {
    workspace_id: args.workspaceId,
    conversation_id: args.conversationId,
    sender_type: "agent",
    customer_id: null,
    agent_id: user.id,
    sender_name: senderName,
    body,
    visibility: args.visibility,
  };

  const { data, error } = await supabase
    .from("messages")
    .insert(insertData)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
