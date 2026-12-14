"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Minus,
  PictureInPicture2,
} from "lucide-react";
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
  showTransactions?: boolean;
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
  showTransactions = true,
}: VercelBoardActivityProps) {
  const [updateCount, setUpdateCount] = useState(0);
  const isFirstRender = useRef(true);

  const STORAGE_KEY = "vercel-board-activity-popout";
  const [isPoppedOut, setIsPoppedOut] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: 24,
    y: 24,
  });
  const popoutRef = useRef<HTMLElement | null>(null);
  const dragOffset = useRef<{ x: number; y: number } | null>(null);

  const clampPosition = useCallback((x: number, y: number) => {
    if (typeof window === "undefined") return { x, y };
    const el = popoutRef.current;
    const width = el?.offsetWidth ?? 420;
    const height = el?.offsetHeight ?? 80;
    const maxX = Math.max(8, window.innerWidth - width - 8);
    const maxY = Math.max(8, window.innerHeight - height - 8);
    return {
      x: Math.min(Math.max(8, x), maxX),
      y: Math.min(Math.max(8, y), maxY),
    };
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          isPoppedOut: boolean;
          isMinimized: boolean;
          x: number;
          y: number;
        }>;
        if (typeof parsed.isPoppedOut === "boolean") {
          setIsPoppedOut(parsed.isPoppedOut);
        }
        if (typeof parsed.isMinimized === "boolean") {
          setIsMinimized(parsed.isMinimized);
        }
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          setPosition(clampPosition(parsed.x, parsed.y));
        }
      } else if (typeof window !== "undefined") {
        setPosition({
          x: Math.max(16, window.innerWidth - 440),
          y: 24,
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, [clampPosition]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isPoppedOut,
          isMinimized,
          x: position.x,
          y: position.y,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [isPoppedOut, isMinimized, position]);

  useEffect(() => {
    if (!isPoppedOut) return;
    const handleResize = () => {
      setPosition((prev) => clampPosition(prev.x, prev.y));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isPoppedOut, clampPosition]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    const next = clampPosition(
      e.clientX - dragOffset.current.x,
      e.clientY - dragOffset.current.y
    );
    setPosition(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    dragOffset.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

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

  const allTransactions = showTransactions
    ? [...transactions, ...events].reverse()
    : [];

  const statusBadge = (
    <span
      className={`rounded-full border border-zinc-900 px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
        isApproved
          ? "bg-[#38D9A9] text-zinc-900"
          : "bg-[#FFD43B] text-zinc-900"
      }`}
    >
      {isApproved ? "status=approved" : "status=awaiting-approval"}
    </span>
  );

  const transactionList =
    allTransactions.length === 0 ? (
      <p className="mt-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-500">
        No board transactions yet. Compose a wish plan to start agent activity.
      </p>
    ) : (
      <div
        className={
          isPoppedOut
            ? "mt-3 grid max-h-[60vh] grid-cols-1 gap-2 overflow-y-auto pr-1"
            : "mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {allTransactions.map((tx) => (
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
    );

  if (isPoppedOut) {
    return (
      <>
        <div className="flex items-center justify-between rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#1971C2]" />
            <span className="font-semibold">
              Vercel Board Activity is popped out ({allTransactions.length} events)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsPoppedOut(false);
              setIsMinimized(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-900 bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-900 hover:bg-zinc-100"
          >
            <Minimize2 className="h-3 w-3" />
            Dock inline
          </button>
        </div>

        <section
          ref={popoutRef}
          key={updateCount}
          style={{ left: `${position.x}px`, top: `${position.y}px` }}
          className="brutal-card fixed z-50 w-[420px] max-w-[calc(100vw-1rem)] rounded-2xl border-zinc-900 bg-white p-4 shadow-2xl"
        >
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="flex cursor-grab select-none items-center justify-between gap-2 active:cursor-grabbing"
          >
            <div className="flex min-w-0 items-center gap-2">
              <GripHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900 bg-[#E7F5FF] text-[#1971C2]">
                <Activity className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
                  Vercel Board Activity
                </span>
                {!isMinimized && (
                  <h2 className="truncate text-xs font-extrabold text-zinc-900">
                    Agent Transactions ({threadId})
                  </h2>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {statusBadge}
              <button
                type="button"
                onClick={() => setIsMinimized((prev) => !prev)}
                title={isMinimized ? "Expand" : "Minimize"}
                aria-label={isMinimized ? "Expand popout" : "Minimize popout"}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-zinc-900 bg-zinc-50 text-zinc-800 hover:bg-zinc-200"
              >
                {isMinimized ? (
                  <Maximize2 className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPoppedOut(false);
                  setIsMinimized(false);
                }}
                title="Dock inline"
                aria-label="Dock inline"
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-zinc-900 bg-zinc-50 text-zinc-800 hover:bg-zinc-200"
              >
                <Minimize2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {!isMinimized && transactionList}
        </section>
      </>
    );
  }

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

        <div className="flex items-center gap-2">
          {statusBadge}
          <button
            type="button"
            onClick={() => setIsPoppedOut(true)}
            title="Pop out draggable monitor"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-900 bg-zinc-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-zinc-900 hover:bg-zinc-200"
          >
            <PictureInPicture2 className="h-3 w-3" />
            Pop out
          </button>
        </div>
      </div>

      {transactionList}
    </section>
  );
}
