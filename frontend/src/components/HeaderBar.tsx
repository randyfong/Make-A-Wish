"use client";

import { Star } from "lucide-react";

export function HeaderBar() {
  return (
    <header className="space-y-2">
      <div className="brutal-card flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#FF2A6D] via-[#FF476F] to-[#FF6B6B] px-5 py-3.5 text-white">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#FFD43B] text-zinc-900 shadow-[2px_2px_0px_#18181b]">
            <Star className="h-5 w-5 fill-zinc-900" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight leading-tight">
              Make a Wish
            </h1>
            <p className="text-xs font-medium text-white/90">
              Wish copilot for little stars — grown-ups still hold the keys
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
