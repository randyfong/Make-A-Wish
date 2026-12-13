"use client";

import type { FulfillmentPlan } from "@/types/wish";

interface GrownUpHelperRailProps {
  plan: FulfillmentPlan;
  onToggleSafetyFlag: (flagId: string) => void;
  onToggleStepApproval: (stepNumber: number) => void;
  onToggleDraftApproval: (draftId: string) => void;
  onApproveRemainingAndExport: () => void;
  exportMessage: string | null;
}

export function GrownUpHelperRail({
  plan,
  onToggleSafetyFlag,
  onToggleStepApproval,
  onToggleDraftApproval,
  onApproveRemainingAndExport,
  exportMessage,
}: GrownUpHelperRailProps) {
  const allFlagsAcked = plan.safety_flags.every((f) => f.acknowledged);
  const allStepsApproved = plan.steps.every(
    (s) => s.approval_status === "APPROVED"
  );
  const allDraftsApproved = plan.outreach_drafts.every((d) => d.approved);
  const isGateApproved = allFlagsAcked && allStepsApproved && allDraftsApproved;

  return (
    <section className="brutal-card flex flex-col justify-between rounded-2xl bg-[#18181B] p-5 text-zinc-100">
      <div className="space-y-5">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
            Grown-Up Helper
          </span>

          <div className="mt-2.5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#27272A] p-3">
              <span className="block text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                Estimated Total
              </span>
              <span className="mt-0.5 block text-lg font-extrabold text-white">
                ${plan.total_estimated_usd.toLocaleString()}
              </span>
            </div>

            <div className="rounded-xl bg-[#27272A] p-3">
              <span className="block text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                Steps
              </span>
              <span className="mt-0.5 block text-lg font-extrabold text-white">
                {plan.steps.length}
              </span>
            </div>

            <div
              className={`rounded-xl p-3 ${
                isGateApproved ? "bg-[#20C997] text-zinc-900" : "bg-[#FF2A6D] text-white"
              }`}
            >
              <span className="block text-[9px] font-extrabold uppercase tracking-wider opacity-85">
                Gate
              </span>
              <span className="mt-0.5 block text-sm font-extrabold uppercase">
                {isGateApproved ? "APPROVED" : "PENDING"}
              </span>
            </div>
          </div>
        </div>

        {/* Extracted Constraints */}
        <div>
          <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFD43B]">
            Extracted Constraints
          </h3>
          <ul className="mt-1.5 space-y-1 text-xs text-zinc-300 list-disc pl-4">
            {plan.extracted_constraints.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>

        {/* Safety Flags */}
        <div>
          <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6B6B]">
            Safety Flags (Tap to Acknowledge)
          </h3>
          <div className="mt-1.5 space-y-1.5">
            {plan.safety_flags.map((flag) => (
              <button
                key={flag.id}
                type="button"
                onClick={() => onToggleSafetyFlag(flag.id)}
                className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                  flag.acknowledged
                    ? "bg-[#20C997]/15 text-[#63E6BE]"
                    : "bg-[#27272A] text-zinc-300 hover:bg-[#323238]"
                }`}
              >
                <span className="mt-0.5 font-mono text-[11px] font-bold">
                  {flag.acknowledged ? "[✓]" : "[ ]"}
                </span>
                <span>{flag.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Fulfillment Checklist */}
        <div>
          <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFD43B]">
            Fulfillment Checklist — Tap to Toggle Approval
          </h3>
          <div className="mt-2 space-y-2.5">
            {plan.steps.map((step) => {
              const approved = step.approval_status === "APPROVED";
              return (
                <button
                  key={step.step_number}
                  type="button"
                  onClick={() => onToggleStepApproval(step.step_number)}
                  className="w-full rounded-xl border border-zinc-700 bg-[#27272A] p-3 text-left transition-colors hover:border-zinc-500"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">
                      {step.title}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        approved
                          ? "bg-[#20C997] text-zinc-900"
                          : "bg-[#FFD43B] text-zinc-900"
                      }`}
                    >
                      {approved ? "APPROVED" : "PENDING APPROVAL"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-zinc-300">
                    {step.coordinator_role} · ${step.step_total_usd.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                    {step.accessibility_notes}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Outreach Drafts */}
        <div>
          <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFD43B]">
            Outreach Drafts (Never Sent)
          </h3>
          <div className="mt-2 space-y-2.5">
            {plan.outreach_drafts.map((draft) => (
              <div
                key={draft.id}
                className="rounded-xl border border-zinc-700 bg-[#27272A] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-white">
                    {draft.recipient_type === "family_caregiver"
                      ? "Family caregiver (alias only — no real address)"
                      : "Venue / vendor (no real contact until approved)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleDraftApproval(draft.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      draft.approved
                        ? "bg-[#20C997] text-zinc-900"
                        : "bg-[#FFD43B] text-zinc-900"
                    }`}
                  >
                    {draft.approved ? "APPROVED (UNSENT)" : "UNSENT"}
                  </button>
                </div>
                <p className="mt-1 text-[11px] font-bold text-[#FFD43B]">
                  {draft.subject}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-zinc-300">
                  {draft.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="mt-5 space-y-2">
        <button
          type="button"
          onClick={onApproveRemainingAndExport}
          className="w-full rounded-full bg-[#FFD43B] px-4 py-3 text-xs font-extrabold text-zinc-900 transition-transform hover:-translate-y-0.5"
        >
          {isGateApproved
            ? "Export approved Markdown brief"
            : "Approve remaining & export"}
        </button>

        {exportMessage && (
          <p className="rounded-lg bg-[#20C997]/20 px-3 py-1.5 text-center text-[11px] font-semibold text-[#63E6BE]">
            {exportMessage}
          </p>
        )}

        <p className="text-[10px] leading-relaxed text-zinc-400">
          Toggle each step in the checklist, or export to approve remaining. This
          writes a local Markdown brief only — it does not email families or
          vendors.
        </p>
      </div>
    </section>
  );
}
