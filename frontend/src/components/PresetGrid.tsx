"use client";

import type { WishPreset } from "@/lib/presets";

interface PresetGridProps {
  presets: WishPreset[];
  activePresetId: string;
  onSelectPreset: (preset: WishPreset) => void;
}

const COLOR_CLASSES: Record<WishPreset["cardColor"], string> = {
  white: "bg-white text-zinc-900",
  yellow: "bg-[#FFE033] text-zinc-900",
  teal: "bg-[#20C997] text-zinc-900",
  purple: "bg-[#845EF7] text-white",
};

export function PresetGrid({
  presets,
  activePresetId,
  onSelectPreset,
}: PresetGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      {presets.map((preset) => {
        const isActive = preset.id === activePresetId;
        const isPurple = preset.cardColor === "purple";

        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className={`brutal-card flex flex-col justify-between rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5 ${
              COLOR_CLASSES[preset.cardColor]
            } ${isActive ? "ring-4 ring-[#FF2A6D]/40" : ""}`}
          >
            <div>
              <span
                className={`inline-block text-[10px] font-extrabold uppercase tracking-wider ${
                  isPurple ? "text-white/80" : "text-zinc-600"
                }`}
              >
                {preset.badge}
              </span>
              <h2 className="mt-0.5 text-base font-extrabold leading-snug">
                {preset.profile.child_alias}
              </h2>
              <p
                className={`text-xs font-bold ${
                  isPurple ? "text-amber-200" : "text-[#E64980]"
                }`}
              >
                Age {preset.profile.age}
              </p>
              <p
                className={`mt-2 line-clamp-3 text-xs leading-relaxed ${
                  isPurple ? "text-white/95" : "text-zinc-800"
                }`}
              >
                {preset.profile.wish_prompt}
              </p>
            </div>

            <p
              className={`mt-3 border-t pt-2 text-[11px] font-medium ${
                isPurple
                  ? "border-white/25 text-white/85"
                  : "border-zinc-900/15 text-zinc-600"
              }`}
            >
              {preset.tagSummary}
            </p>
          </button>
        );
      })}
    </div>
  );
}
