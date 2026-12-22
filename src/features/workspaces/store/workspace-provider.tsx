
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { PropsWithChildren } from "react";

import { useAuth } from "@/features/auth/auth-provider";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

export type Workspace =
  Database["public"]["Tables"]["workspaces"]["Row"];

interface WorkspaceContextValue {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  selectWorkspace: (id: string) => void;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext =
  createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  children,
}: PropsWithChildren) {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] =
    useState<Workspace | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  const storageKey = userId
    ? `supportflow-active-workspace:${userId}`
    : null;

  const refreshWorkspaces = useCallback(async () => {
    if (!userId || !storageKey) {
      setWorkspaces([]);
      setActiveWorkspace(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Find the workspaces this user belongs to.
      const {
        data: memberships,
        error: membershipError,
      } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", userId);

      if (membershipError) {
        throw membershipError;
      }

      const workspaceIds = [
        ...new Set(
          (memberships ?? []).map(
            (membership) => membership.workspace_id,
          ),
        ),
      ];

      // 2. Handle users who don't belong to any workspace yet.
      if (workspaceIds.length === 0) {
        setWorkspaces([]);
        setActiveWorkspace(null);
        localStorage.removeItem(storageKey);
        return;
      }

      // 3. Fetch the actual workspace records.
      const {
        data: workspaceData,
        error: workspaceError,
      } = await supabase
        .from("workspaces")
        .select("*")
        .in("id", workspaceIds);

      if (workspaceError) {
        throw workspaceError;
      }

      const availableWorkspaces = workspaceData ?? [];

      // 4. Restore the previously selected workspace if accessible.
      const savedWorkspaceId = localStorage.getItem(storageKey);

      const selectedWorkspace =
        availableWorkspaces.find(
          (workspace) => workspace.id === savedWorkspaceId,
        ) ?? availableWorkspaces[0] ?? null;

      setWorkspaces(availableWorkspaces);
      setActiveWorkspace(selectedWorkspace);

      if (selectedWorkspace) {
        localStorage.setItem(
          storageKey,
          selectedWorkspace.id,
        );
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load your workspaces.";

      setError(message);
      setWorkspaces([]);
      setActiveWorkspace(null);
    } finally {
      setIsLoading(false);
    }
  }, [userId, storageKey]);

  // Load workspaces when authentication becomes available.
  useEffect(() => {
    if (isAuthLoading) {
      setIsLoading(true);
      return;
    }

    if (!userId) {
      setWorkspaces([]);
      setActiveWorkspace(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    void refreshWorkspaces();
  }, [isAuthLoading, userId, refreshWorkspaces]);

  // Change the active workspace.
  const selectWorkspace = useCallback(
    (id: string) => {
      const selected = workspaces.find(
        (workspace) => workspace.id === id,
      );

      if (!selected) {
        return;
      }

      setActiveWorkspace(selected);

      if (storageKey) {
        localStorage.setItem(storageKey, selected.id);
      }
    },
    [workspaces, storageKey],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      workspaces,
      activeWorkspace,
      isLoading,
      error,
      selectWorkspace,
      refreshWorkspaces,
    }),
    [
      workspaces,
      activeWorkspace,
      isLoading,
      error,
      selectWorkspace,
      refreshWorkspaces,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider.",
    );
  }

  return context;
}
