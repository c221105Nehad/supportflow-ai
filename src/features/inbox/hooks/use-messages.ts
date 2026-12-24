
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useWorkspace } from "@/features/workspaces/store/workspace-provider";

import {
  getConversationMessages,
  sendAgentMessage,
} from "../services/message-service";

import { inboxQueryKeys } from "./query-keys";

import type { Database } from "@/lib/database.types";

type MessageVisibility =
  Database["public"]["Enums"]["message_visibility"];

export function useMessages(conversationId: string | null) {
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useQuery({
    queryKey: inboxQueryKeys.messages(
      workspaceId,
      conversationId,
    ),

    queryFn: () => {
      if (!workspaceId || !conversationId) {
        throw new Error(
          "A workspace and conversation must be selected.",
        );
      }

      return getConversationMessages(
        workspaceId,
        conversationId,
      );
    },

    enabled: Boolean(workspaceId && conversationId),

    staleTime: 15_000,
  });
}

export function useSendAgentMessage(conversationId: string | null) {
  const queryClient = useQueryClient();

  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useMutation({
    mutationFn: async (args: {
      body: string;
      visibility: MessageVisibility;
    }) => {
      if (!workspaceId || !conversationId) {
        throw new Error(
          "A workspace and conversation must be selected.",
        );
      }

      return sendAgentMessage({
        workspaceId,
        conversationId,
        body: args.body,
        visibility: args.visibility,
      });
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: inboxQueryKeys.messages(
            workspaceId,
            conversationId,
          ),
        }),

        queryClient.invalidateQueries({
          queryKey: inboxQueryKeys.conversations(workspaceId),
        }),
      ]);
    },
  });
}
