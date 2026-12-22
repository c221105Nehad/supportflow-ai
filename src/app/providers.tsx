
import type { PropsWithChildren } from "react";

import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AuthProvider } from "@/features/auth/auth-provider";
import { WorkspaceProvider } from "@/features/workspaces/store/workspace-provider";

import { queryClient } from "./query-client";

export function AppProviders({
  children,
}: PropsWithChildren) {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </QueryClientProvider>
      </WorkspaceProvider>
    </AuthProvider>
  );
}
