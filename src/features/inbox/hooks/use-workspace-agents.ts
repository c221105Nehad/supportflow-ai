
import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/features/workspaces/store/workspace-provider";

import { inboxQueryKeys } from "./query-keys";

import type { Database } from "@/lib/database.types";

type WorkspaceRole =
  Database["public"]["Enums"]["workspace_role"];

export interface WorkspaceAgent {
  userId: string;
  role: WorkspaceRole;
  profile: {
    id: string;
    full_name: string;
    email: string | null;
    avatar_url: string | null;
  } | null;
}

async function getWorkspaceAgents(
  workspaceId: string,
): Promise<WorkspaceAgent[]> {
  const { data: memberships, error: membershipError } =
    await supabase
      .from("workspace_members")
      .select("user_id, role")
      .eq("workspace_id", workspaceId);

  if (membershipError) {
    throw membershipError;
  }

  const userIds = [
    ...new Set((memberships ?? []).map((member) => member.user_id)),
  ];

  if (userIds.length === 0) {
    return [];
  }

  const { data: profiles, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url")
      .in("id", userIds);

  if (profileError) {
    throw profileError;
  }

  const profilesById = new Map(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile,
    ]),
  );

  return (memberships ?? []).map((membership) => ({
    userId: membership.user_id,
    role: membership.role,
    profile: profilesById.get(membership.user_id) ?? null,
  }));
}

export function useWorkspaceAgents() {
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useQuery({
    queryKey: inboxQueryKeys.agents(workspaceId),

    queryFn: () => {
      if (!workspaceId) {
        throw new Error("No active workspace selected.");
      }

      return getWorkspaceAgents(workspaceId);
    },

    enabled: Boolean(workspaceId),

    staleTime: 60_000,
  });
}
