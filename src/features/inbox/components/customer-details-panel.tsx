import {
  Building2,
  CalendarDays,
  Flag,
  Mail,
  MessageCircle,
  Tag,
  ArrowLeft,
} from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";
import { Separator } from "@/components/ui/separator";

import type { Agent, Conversation, Customer } from "../types";

interface CustomerDetailsPanelProps {
  customer: Customer;
  conversation: Conversation;
  assignee: Agent | null;
  agents: Agent[];
  onAssigneeChange: (agentId: string | null) => void;
  onBack: () => void;
}

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-rose-50 text-rose-700",
};

const statusStyles = {
  open: "bg-indigo-50 text-indigo-700",
  pending: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

function formatCustomerSince(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <div className="text-xs font-medium text-slate-700">{children}</div>
    </div>
  );
}

export function CustomerDetailsPanel({
  customer,
  conversation,
  assignee,
  agents,
  onAssigneeChange,
  onBack,
}: CustomerDetailsPanelProps) {
  const ChannelIcon = conversation.channel === "email" ? Mail : MessageCircle;

  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-slate-200 bg-white xl:w-[280px] xl:border-l xl:border-t-0">
      {/* Panel heading */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversation"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 xl:hidden"
        >
          <ArrowLeft size={17} />
        </button>

        <h2 className="text-xs font-bold text-slate-900">Customer details</h2>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {/* Customer profile */}
        <section className="flex flex-col items-center text-center">
          <UserAvatar
            name={customer.name}
            src={customer.avatarUrl}
            size="lg"
            className="mb-3 size-14"
            fallbackClassName="bg-indigo-100 text-lg font-bold text-indigo-700"
          />

          <h3 className="text-sm font-bold text-slate-900">{customer.name}</h3>

          <p className="mt-1 break-all text-[11px] text-slate-400">
            {customer.email}
          </p>

          {customer.company && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">
              <Building2 size={11} />
              {customer.company}
            </div>
          )}
        </section>

        <Separator />

        {/* Customer information */}
        <section className="space-y-4">
          <h3 className="text-[11px] font-bold text-slate-800">
            Customer information
          </h3>

          <DetailRow label="Email address">
            <div className="flex items-center gap-2">
              <Mail size={13} className="shrink-0 text-slate-400" />
              <span className="break-all">{customer.email}</span>
            </div>
          </DetailRow>

          {customer.company && (
            <DetailRow label="Company">
              <div className="flex items-center gap-2">
                <Building2 size={13} className="text-slate-400" />
                {customer.company}
              </div>
            </DetailRow>
          )}

          <DetailRow label="Customer since">
            <div className="flex items-center gap-2">
              <CalendarDays size={13} className="text-slate-400" />
              {formatCustomerSince(customer.createdAt)}
            </div>
          </DetailRow>
        </section>

        <Separator />

        {/* Conversation attributes */}
        <section className="space-y-4">
          <h3 className="text-[11px] font-bold text-slate-800">
            Conversation attributes
          </h3>

          <DetailRow label="Status">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyles[conversation.status]}`}
            >
              {conversation.status}
            </span>
          </DetailRow>

          <DetailRow label="Priority">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${priorityStyles[conversation.priority]}`}
            >
              <Flag size={11} />
              {conversation.priority}
            </span>
          </DetailRow>

          <DetailRow label="Channel">
            <div className="flex items-center gap-2">
              <ChannelIcon size={14} className="text-slate-400" />
              <span className="capitalize">
                {conversation.channel === "chat" ? "Live chat" : "Email"}
              </span>
            </div>
          </DetailRow>

          <DetailRow label="Assigned agent">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <UserAvatar
                  name={assignee?.name ?? "Unassigned"}
                  size="sm"
                  className="size-6"
                  fallbackClassName="bg-indigo-100 text-[9px] font-bold text-indigo-700"
                />

                <span>{assignee?.name ?? "Unassigned"}</span>
              </div>

              <select
                value={conversation.assigneeId ?? ""}
                onChange={(event) =>
                  onAssigneeChange(event.target.value || null)
                }
                aria-label="Assign support agent"
                className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Unassigned</option>

                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>
          </DetailRow>
        </section>

        <Separator />

        {/* Conversation tags */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Tag size={13} className="text-slate-400" />

            <h3 className="text-[11px] font-bold text-slate-800">Tags</h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {conversation.tags.length > 0 ? (
              conversation.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-[10px] text-slate-400">
                No tags assigned
              </span>
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}
