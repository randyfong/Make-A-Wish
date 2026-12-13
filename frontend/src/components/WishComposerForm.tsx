"use client";

import type { WishProfile } from "@/types/wish";

interface WishComposerFormProps {
  profile: WishProfile;
  onChange: (updated: WishProfile) => void;
  onCompose: () => void;
  onReset: () => void;
  isComposing?: boolean;
}

export function WishComposerForm({
  profile,
  onChange,
  onCompose,
  onReset,
  isComposing = false,
}: WishComposerFormProps) {
  return (
    <div className="brutal-card flex flex-col justify-between rounded-2xl bg-white p-5">
      <div className="space-y-3.5">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
              Child Alias
            </label>
            <input
              type="text"
              value={profile.child_alias}
              onChange={(e) =>
                onChange({ ...profile, child_alias: e.target.value })
              }
              placeholder="e.g. Maya Starlight"
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
              Age
            </label>
            <input
              type="number"
              min={1}
              max={18}
              value={profile.age}
              onChange={(e) =>
                onChange({
                  ...profile,
                  age: Math.max(1, Math.min(18, Number(e.target.value) || 1)),
                })
              }
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
            Wish Prompt
          </label>
          <textarea
            rows={3}
            value={profile.wish_prompt}
            onChange={(e) =>
              onChange({ ...profile, wish_prompt: e.target.value })
            }
            placeholder="Describe the child's wish..."
            className="mt-1 w-full resize-none rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
              Medical / Sensory Notes
            </label>
            <textarea
              rows={3}
              value={profile.medical_allergy_notes}
              onChange={(e) =>
                onChange({
                  ...profile,
                  medical_allergy_notes: e.target.value,
                })
              }
              placeholder="Allergies, crowd limits, fatigue..."
              className="mt-1 w-full resize-none rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs leading-relaxed text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
              Mobility Notes
            </label>
            <textarea
              rows={3}
              value={profile.mobility_notes}
              onChange={(e) =>
                onChange({ ...profile, mobility_notes: e.target.value })
              }
              placeholder="Stroller, step-free, wheelchair..."
              className="mt-1 w-full resize-none rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs leading-relaxed text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCompose}
          disabled={isComposing}
          className="brutal-pill rounded-full bg-gradient-to-r from-[#FF2A6D] to-[#FF5E62] px-4 py-2.5 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {isComposing ? "Composing..." : "Compose wish plan"}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="brutal-pill rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-zinc-900 transition-transform hover:-translate-y-0.5"
        >
          Start a new wish
        </button>
      </div>
    </div>
  );
}
