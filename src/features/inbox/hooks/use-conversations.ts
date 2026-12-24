
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useWorkspace } from "@/features/workspaces/store/workspace-provider";

import {
  assignConversation,
  getWorkspaceConversations,
  updateConversationPriority,
  updateConversationStatus,
} from "../services/conversation-service";

import { inboxQueryKeys } from "./query-keys";

import type { Database } from "@/lib/database.types";

type ConversationStatus =
  Database["public"]["Enums"]["ticket_status"];

type ConversationPriority =
  Database["public"]["Enums"]["conversation_priority"];

export function useConversations() {
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useQuery({
    queryKey: inboxQueryKeys.conversations(workspaceId),

    queryFn: () => {
      if (!workspaceId) {
        throw new Error("No active workspace selected.");
      }

      return getWorkspaceConversations(workspaceId);
    },

    enabled: Boolean(workspaceId),

    staleTime: 30_000,
  });
}

export function useUpdateConversationStatus() {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useMutation({
    mutationFn: async (args: {
      conversationId: string;
      status: ConversationStatus;
    }) => {
      if (!workspaceId) {
        throw new Error("No active workspace selected.");
      }

      return updateConversationStatus(
        workspaceId,
        args.conversationId,
        args.status,
      );
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: inboxQueryKeys.conversations(workspaceId),
      });
    },
  });
}

export function useUpdateConversationPriority() {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useMutation({
    mutationFn: async (args: {
      conversationId: string;
      priority: ConversationPriority;
    }) => {
      if (!workspaceId) {
        throw new Error("No active workspace selected.");
      }

      return updateConversationPriority(
        workspaceId,
        args.conversationId,
        args.priority,
      );
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: inboxQueryKeys.conversations(workspaceId),
      });
    },
  });
}

export function useAssignConversation() {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();

  const workspaceId = activeWorkspace?.id ?? null;

  return useMutation({
    mutationFn: async (args: {
      conversationId: string;
      assigneeId: string | null;
    }) => {
      if (!workspaceId) {
        throw new Error("No active workspace selected.");
      }

      return assignConversation(
        workspaceId,
        args.conversationId,
        args.assigneeId,
      );
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: inboxQueryKeys.conversations(workspaceId),
      });
    },
  });
}
