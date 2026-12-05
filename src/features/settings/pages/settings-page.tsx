
import { useState } from "react";
import { RotateCcw, Database, ShieldAlert } from "lucide-react";

import { useInboxStore } from "@/features/inbox/store/inbox-store";

export function SettingsPage() {
  const resetDemoData = useInboxStore(
    (state) => state.resetDemoData
  );

  const [resetComplete, setResetComplete] = useState(false);

  function handleReset() {
    const confirmed = window.confirm(
      "Reset all demonstration conversations, messages, assignments, statuses, and priorities to their original values? This action cannot be undone."
    );

    if (!confirmed) return;

    resetDemoData();
    setResetComplete(true);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Workspace Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your workspace and application preferences.
        </p>
      </div>

      {/* Data management */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Database size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Data management
            </h2>

            <p className="text-xs text-slate-400">
              Manage your local demonstration data.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-start gap-2">
            <ShieldAlert
              size={17}
              className="mt-0.5 shrink-0 text-amber-700"
            />

            <div>
              <h3 className="text-xs font-semibold text-amber-900">
                Demonstration data environment
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                SupportFlow AI currently uses locally persisted
                demonstration data. Resetting will restore the
                original mock conversations, messages, assignments,
                and ticket attributes.
              </p>
            </div>
          </div>
        </div>

        {resetComplete && (
          <p
            role="status"
            className="mt-4 text-xs font-medium text-emerald-700"
          >
            Demonstration data successfully restored.
          </p>
        )}

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-slate-800">
              Reset demonstration data
            </p>

            <p className="mt-1 text-[11px] text-slate-400">
              Restore the original sample conversations and messages.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
          >
            <RotateCcw size={14} />
            Reset demo data
          </button>
        </div>
      </section>
    </div>
  );
}
