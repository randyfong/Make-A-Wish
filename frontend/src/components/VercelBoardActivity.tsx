"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, CheckCircle2, Clock } from "lucide-react";
import type { FulfillmentPlan } from "@/types/wish";

export interface BoardAgentEvent {
  id: string;
  channel: string;
  role: string;
  action: string;
  status: "completed" | "awaiting_approval" | "approved";
  timestamp?: string;
}

interface VercelBoardActivityProps {
  plan: FulfillmentPlan;
  threadId: string;
  events?: BoardAgentEvent[];
}

interface BoardTransaction {
  id: string;
  channel: string;
  role: string;
  action: string;
  status: "completed" | "awaiting_approval" | "approved";
}

export function VercelBoardActivity({
  plan,
  threadId,
  events = [],
}: VercelBoardActivityProps) {
  const [updateCount, setUpdateCount] = useState(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setUpdateCount((count) => count + 1);
  }, [plan, threadId]);

  const isApproved = plan.overall_status === "APPROVED";
  const ackedFlags = plan.safety_flags.filter((f) => f.acknowledged).length;
  const approvedSteps = plan.steps.filter(
    (s) => s.approval_status === "APPROVED"
  ).length;
  const approvedDrafts = plan.outreach_drafts.filter((d) => d.approved).length;

  const transactions: BoardTransaction[] = [
    {
      id: "tx-intake",
      channel: "#wish-intake",
      role: "intake-structurer",
      action: `Claimed & normalized WishProfile for ${plan.profile.child_alias}; spawned #plan-and-safety tasks`,
      status: "completed",
    },
    {
      id: "tx-safety",
      channel: "#plan-and-safety",
      role: "care-safety-reviewer",
      action: `Posted SafetyReview (${plan.safety_flags.length} safety flag${plan.safety_flags.length === 1 ? "" : "s"})`,
      status: "completed",
    },
    {
      id: "tx-planner",
      channel: "#plan-and-safety",
      role: "experience-planner",
      action: `Reconciled ${plan.steps.length}-step FulfillmentBudget ($${plan.total_estimated_usd.toLocaleString()})`,
      status: "completed",
    },
    {
      id: "tx-story",
      channel: "#story-and-drafts",
      role: "story-illustrator",
      action: `Posted ChildKeepsake ("${plan.child_keepsake.headline}")`,
      status: "completed",
    },
    {
      id: "tx-outreach",
      channel: "#story-and-drafts",
      role: "outreach-drafter",
      action: `Posted ${plan.outreach_drafts.length} UNSENT drafts to #grownup-gate`,
      status: "completed",
    },
    {
      id: "tx-gate-flags",
      channel: "#grownup-gate",
      role: "gatekeeper-exporter",
      action: `Safety flags: ${ackedFlags}/${plan.safety_flags.length} acknowledged`,
      status:
        ackedFlags === plan.safety_flags.length
          ? "approved"
          : "awaiting_approval",
    },
    {
      id: "tx-gate-steps",
      channel: "#grownup-gate",
      role: "gatekeeper-exporter",
      action: `Itinerary steps: ${approvedSteps}/${plan.steps.length} approved`,
      status:
        approvedSteps === plan.steps.length ? "approved" : "awaiting_approval",
    },
    {
      id: "tx-gate-drafts",
      channel: "#grownup-gate",
      role: "gatekeeper-exporter",
      action: `Outreach drafts: ${approvedDrafts}/${plan.outreach_drafts.length} approved (UNSENT)`,
      status:
        approvedDrafts === plan.outreach_drafts.length
          ? "approved"
          : "awaiting_approval",
    },
    {
      id: "tx-gate",
      channel: "#grownup-gate",
      role: "gatekeeper-exporter",
      action: isApproved
        ? "All grown-up approvals recorded — export unlocked"
        : "Holding export — awaiting grown-up sign-off",
      status: isApproved ? "approved" : "awaiting_approval",
    },
  ];

  return (
    <section
      key={updateCount}
      className="brutal-card animate-board-update rounded-2xl border-zinc-900 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-zinc-900 bg-[#E7F5FF] text-[#1971C2]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
              Vercel Board Activity
            </span>
            <h2 className="text-sm font-extrabold text-zinc-900">
              Agent Transactions ({threadId})
            </h2>
          </div>
        </div>

        <span
          className={`rounded-full border border-zinc-900 px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
            isApproved
              ? "bg-[#38D9A9] text-zinc-900"
              : "bg-[#FFD43B] text-zinc-900"
          }`}
        >
          {isApproved ? "status=approved" : "status=awaiting-approval"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {[...transactions, ...events].reverse().map((tx) => (
          <div
            key={tx.id}
            className="flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs"
          >
            {tx.status === "awaiting_approval" ? (
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E67700]" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0CA678]" />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-[#6741D9]">
                  {tx.channel}
                </span>
                <span className="text-[10px] font-bold text-zinc-500">
                  {tx.role}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-zinc-700">
                {tx.action}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
