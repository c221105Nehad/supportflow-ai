
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/features/workspaces/store/workspace-provider";

import { inboxQueryKeys } from "./query-keys";

export function useInboxRealtime() {
  const queryClient = useQueryClient();

  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  useEffect(() => {
    if (!workspaceId) {
      return;
    }

    const channel = supabase
      .channel(`inbox:${workspaceId}`)

      // Conversation changes: status, priority, assignment, etc.
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "conversations",
          filter: `workspace_id=eq.${workspaceId}`,
        },
        () => {
          void queryClient.invalidateQueries({
            queryKey: inboxQueryKeys.conversations(workspaceId),
          });
        },
      )

      // Message changes: new replies and internal notes.
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `workspace_id=eq.${workspaceId}`,
        },
        () => {
          void Promise.all([
            queryClient.invalidateQueries({
              queryKey: inboxQueryKeys.messagesForWorkspace(
                workspaceId,
              ),
            }),

            queryClient.invalidateQueries({
              queryKey: inboxQueryKeys.conversations(workspaceId),
            }),
          ]);
        },
      )

      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient, workspaceId]);
}
