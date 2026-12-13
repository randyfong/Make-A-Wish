"use client";

import { Sun } from "lucide-react";
import type { FulfillmentPlan } from "@/types/wish";

interface ChildKeepsakeRailProps {
  plan: FulfillmentPlan;
  imageUrl: string | null;
  imageError?: string | null;
}

export function ChildKeepsakeRail({
  plan,
  imageUrl,
  imageError,
}: ChildKeepsakeRailProps) {
  const { child_keepsake, profile } = plan;

  return (
    <section className="brutal-card flex flex-col justify-between rounded-2xl border-[#FF476F] bg-white p-5">
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E64980]">
          For the Child
        </span>

        <div className="mt-2 flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#FFD43B] text-zinc-900">
            <Sun className="h-4 w-4" />
          </div>
          <h2 className="text-lg font-extrabold leading-snug text-zinc-900">
            {child_keepsake.headline}
          </h2>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-zinc-700">
          {child_keepsake.wish_letter}
        </p>
      </div>

      <div className="mt-5 rounded-2xl border-2 border-zinc-900 bg-gradient-to-br from-[#6741D9] via-[#7950F2] to-[#9775FA] p-4 text-white shadow-[3px_3px_0px_#18181b]">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/80">
          Keepsake Art Prompt
        </span>
        <h3 className="mt-0.5 text-base font-extrabold">{profile.child_alias}</h3>

        <p className="mt-2 text-xs leading-relaxed text-white/95">
          {child_keepsake.scene_caption}
        </p>

        <div className="mt-3">
          <span className="inline-block rounded-full border border-zinc-900 bg-[#38D9A9] px-2.5 py-0.5 text-[10px] font-extrabold text-zinc-900">
            Composed with care lens
          </span>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border-2 border-zinc-900 bg-zinc-900">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={child_keepsake.illustration_prompt}
              className="h-64 w-full object-cover"
            />
          ) : imageError ? (
            <div
              role="alert"
              className="flex h-64 w-full items-center justify-center bg-zinc-900 px-6 text-center"
            >
              <p className="text-xs font-semibold text-rose-300">
                {imageError}
              </p>
            </div>
          ) : (
            <div
              aria-label="Generating keepsake illustration"
              className="flex h-64 w-full animate-pulse items-center justify-center bg-zinc-800 px-6 text-center"
            >
              <p className="text-xs font-semibold text-zinc-300">
                A new image is being generated. Thanks for your patience
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
