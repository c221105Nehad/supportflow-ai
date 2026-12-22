
import { Navigate, Outlet } from "react-router";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "../store/workspace-provider";

export function WorkspaceGate() {
  const {
    activeWorkspace,
    isLoading,
    error,
    refreshWorkspaces,
  } = useWorkspace();

  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading your workspace...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <h1 className="text-lg font-semibold">
            Unable to load your workspace
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

          <Button
            className="mt-5"
            onClick={() => void refreshWorkspaces()}
          >
            Try again
          </Button>
        </div>
      </main>
    );
  }

  if (!activeWorkspace) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
