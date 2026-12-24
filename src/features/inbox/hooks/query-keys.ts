export const inboxQueryKeys = {
  all: ["inbox"] as const,

  conversations: (workspaceId: string | null) =>
    ["inbox", "conversations", workspaceId] as const,

  messagesRoot: ["inbox", "messages"] as const,

  messagesForWorkspace: (workspaceId: string) =>
    ["inbox", "messages", workspaceId] as const,

  messages: (workspaceId: string | null, conversationId: string | null) =>
    ["inbox", "messages", workspaceId, conversationId] as const,

  agents: (workspaceId: string | null) =>
    ["inbox", "agents", workspaceId] as const,
};
