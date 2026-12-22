
import { Building2 } from "lucide-react";

import { useWorkspace } from "@/features/workspaces/store/workspace-provider";

export function WorkspaceSwitcher() {
  const {
    workspaces,
    activeWorkspace,
    isLoading,
    selectWorkspace,
  } = useWorkspace();

  if (isLoading || !activeWorkspace) {
    return null;
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Building2 className="size-4 shrink-0 text-muted-foreground" />

      <select
        aria-label="Active workspace"
        value={activeWorkspace.id}
        onChange={(event) => selectWorkspace(event.target.value)}
        disabled={workspaces.length < 2}
        className="h-9 min-w-0 max-w-52 cursor-pointer rounded-md border border-input bg-background px-3 text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-100"
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {workspace.name}
          </option>
        ))}
      </select>
    </div>
  );
}
