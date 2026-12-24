
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Customer =
  Database["public"]["Tables"]["customers"]["Row"];

type Conversation =
  Database["public"]["Tables"]["conversations"]["Row"];

/**
 * Retrieve all customers belonging to a workspace.
 */
export async function getWorkspaceCustomers(
  workspaceId: string,
): Promise<Customer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

/**
 * Retrieve a specific customer.
 */
export async function getCustomerById(
  workspaceId: string,
  customerId: string,
): Promise<Customer> {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("id", customerId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Retrieve a customer's conversation history.
 */
export async function getCustomerConversations(
  workspaceId: string,
  customerId: string,
): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("customer_id", customerId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
