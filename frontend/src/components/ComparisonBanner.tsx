"use client";

import type { FulfillmentPlan } from "@/types/wish";

interface ComparisonBannerProps {
  plan: FulfillmentPlan;
}

export function ComparisonBanner({ plan }: ComparisonBannerProps) {
  const alias = plan.profile.child_alias || "this child";
  const formattedTotal = `$${plan.total_estimated_usd.toLocaleString()}`;

  return (
    <section className="brutal-card rounded-2xl bg-white p-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E64980]">
            What Grok Added
          </span>
          <h2 className="text-base font-extrabold text-zinc-900">
            Grok wrote this plan for your family
          </h2>
          <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-700 list-disc pl-4">
            <li>
              Grok answered {alias}&apos;s actual wish in the letter — not a
              copy-paste holiday note
            </li>
            <li>
              We listed {plan.extracted_constraints.length} care needs grown-ups
              should plan for (rest, crowds, getting around)
            </li>
            <li>
              We made {plan.steps.length} steps that follow the wish, with who
              helps and about {formattedTotal} in costs
            </li>
            <li>
              We flagged {plan.safety_flags.length} things a doctor or
              coordinator should check before anything is booked
            </li>
            <li>
              No emails go out until a grown-up says yes. We drafted{" "}
              {plan.outreach_drafts.length} notes to review (still unsent)
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 rounded-xl bg-[#1C1C22] p-4 text-zinc-200">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
            A Blank Template
          </span>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed list-disc pl-4 text-zinc-300">
            <li>A generic hello that could be for any child</li>
            <li>A vague &ldquo;special day&rdquo; with no rest time or access plan</li>
            <li>Medical notes left in a pile — not turned into a care checklist</li>
            <li>A to-do list with no costs and no one in charge</li>
            <li>No &ldquo;please check with a doctor&rdquo; reminders, and nothing waiting for your OK</li>
          </ul>
        </div>

        <div className="lg:col-span-4 rounded-xl bg-[#1C1C22] p-4 text-zinc-200">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFD43B]">
            This Child&apos;s Plan
          </span>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed list-disc pl-4 text-zinc-200">
            <li className="font-semibold text-white">
              {plan.child_keepsake.headline}
            </li>
            <li>
              How the wish shows up: {plan.child_keepsake.scene_caption}
            </li>
            {plan.steps.map((step) => (
              <li key={step.step_number}>
                {step.title} — {step.coordinator_role}, about $
                {step.step_total_usd.toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
