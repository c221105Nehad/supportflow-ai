
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";

import { ArrowRight, Building2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { useWorkspace } from "@/features/workspaces/store/workspace-provider";
import { supabase } from "@/lib/supabase";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function WorkspaceOnboardingPage() {
  const navigate = useNavigate();

  const {
    activeWorkspace,
    isLoading,
    error: workspaceError,
    refreshWorkspaces,
  } = useWorkspace();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] =
    useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingWorkspaceId, setPendingWorkspaceId] =
    useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);

  // Redirect once the newly created workspace becomes active.
  useEffect(() => {
    if (
      pendingWorkspaceId &&
      activeWorkspace?.id === pendingWorkspaceId
    ) {
      navigate("/inbox", { replace: true });
    }
  }, [pendingWorkspaceId, activeWorkspace, navigate]);

  // Existing workspace members should not see onboarding.
  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Checking your workspace...
          </p>
        </div>
      </main>
    );
  }

  if (activeWorkspace) {
    return <Navigate to="/inbox" replace />;
  }

  function handleNameChange(value: string) {
    setName(value);

    if (!slugManuallyEdited) {
      setSlug(createSlug(value));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError(null);

    const cleanName = name.trim();
    const cleanSlug = createSlug(slug);

    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError(
        "Workspace name must contain between 2 and 80 characters.",
      );
      return;
    }

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cleanSlug)) {
      setFormError(
        "Please enter a valid workspace slug using lowercase letters, numbers, and hyphens.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the workspace and its owner membership atomically.
      const { data: workspaceId, error } = await supabase.rpc(
        "create_workspace",
        {
          p_name: cleanName,
          p_slug: cleanSlug,
        },
      );

      if (error) {
        throw error;
      }

      if (!workspaceId) {
        throw new Error(
          "Workspace creation did not return a workspace ID.",
        );
      }

      // Wait until the provider loads the newly created workspace.
      setPendingWorkspaceId(workspaceId);

      await refreshWorkspaces();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your workspace.",
      );

      setPendingWorkspaceId(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-muted/30 px-4 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 size-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative w-full max-w-lg">
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </div>

          <span className="text-xl font-semibold tracking-tight">
            SupportFlow
          </span>
        </div>

        <Card className="border-border/70 shadow-xl shadow-black/[0.03]">
          <CardHeader className="space-y-3 p-7 pb-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-5" />
            </div>

            <div className="space-y-1">
              <CardTitle className="text-2xl tracking-tight">
                Create your workspace
              </CardTitle>

              <CardDescription className="text-sm leading-relaxed">
                Set up your team's home for managing customer
                conversations, collaborating, and delivering better
                support.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="p-7 pt-2">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="workspace-name"
                  className="text-sm font-medium"
                >
                  Workspace name
                </label>

                <Input
                  id="workspace-name"
                  value={name}
                  onChange={(event) =>
                    handleNameChange(event.target.value)
                  }
                  placeholder="Acme Support Team"
                  maxLength={80}
                  required
                  autoFocus
                  disabled={isSubmitting || pendingWorkspaceId !== null}
                />

                <p className="text-xs text-muted-foreground">
                  Use your company, organization, or team name.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="workspace-slug"
                  className="text-sm font-medium"
                >
                  Workspace slug
                </label>

                <div className="flex items-center overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <span className="shrink-0 border-r border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                    supportflow /
                  </span>

                  <input
                    id="workspace-slug"
                    value={slug}
                    onChange={(event) => {
                      setSlugManuallyEdited(true);
                      setSlug(createSlug(event.target.value));
                    }}
                    placeholder="acme-support-team"
                    maxLength={80}
                    required
                    disabled={isSubmitting || pendingWorkspaceId !== null}
                    className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Lowercase letters, numbers, and hyphens only.
                </p>
              </div>

              {(formError || workspaceError) && (
                <div
                  role="alert"
                  className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                >
                  {formError || workspaceError}
                </div>
              )}

              {pendingWorkspaceId && (
                <div
                  role="status"
                  className="rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground"
                >
                  Your workspace was created. Loading your workspace...
                  <button
                    type="button"
                    onClick={() => void refreshWorkspaces()}
                    className="ml-1 font-medium text-primary underline underline-offset-4"
                  >
                    Retry
                  </button>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={
                  isSubmitting || pendingWorkspaceId !== null
                }
              >
                {isSubmitting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating workspace...
                  </>
                ) : (
                  <>
                    Create workspace
                    <ArrowRight className="ml-1 size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 border-t pt-5">
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                By creating a workspace, you will become its owner.
                You can invite your teammates later.
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          SupportFlow AI · Every conversation. Smarter responses.
        </p>
      </div>
    </main>
  );
}
