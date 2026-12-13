"use client";

import { useState } from "react";
import { HeaderBar } from "@/components/HeaderBar";
import { PresetGrid } from "@/components/PresetGrid";
import { WishComposerForm } from "@/components/WishComposerForm";
import { ComparisonBanner } from "@/components/ComparisonBanner";
import { ChildKeepsakeRail } from "@/components/ChildKeepsakeRail";
import { GrownUpHelperRail } from "@/components/GrownUpHelperRail";
import { MAYA_PLAN, WISH_PRESETS, type WishPreset } from "@/lib/presets";
import type { FulfillmentPlan, WishProfile } from "@/types/wish";

export default function HomePage() {
  const [activePresetId, setActivePresetId] = useState<string>("maya");
  const [profile, setProfile] = useState<WishProfile>(MAYA_PLAN.profile);
  const [plan, setPlan] = useState<FulfillmentPlan>(MAYA_PLAN);
  const [isComposing, setIsComposing] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const handleSelectPreset = (preset: WishPreset) => {
    setActivePresetId(preset.id);
    setProfile(preset.profile);
    setPlan(preset.plan);
    setExportMessage(null);
  };

  const handleReset = () => {
    setActivePresetId("");
    setExportMessage(null);
    setProfile({
      wish_id: `wish_${Date.now()}`,
      child_alias: "",
      age: 8,
      wish_prompt: "",
      medical_allergy_notes: "",
      mobility_notes: "",
      constraint_tags: [],
    });
  };

  const handleCompose = () => {
    setIsComposing(true);
    setExportMessage(null);

    const alias = profile.child_alias.trim() || "Little Star";
    const updatedPlan: FulfillmentPlan = {
      ...plan,
      wish_id: profile.wish_id,
      overall_status: "PENDING",
      profile: { ...profile, child_alias: alias },
      child_keepsake: {
        ...plan.child_keepsake,
        headline: `${alias}'s Custom Wish Plan`,
        wish_letter: `Oh ${alias}, what a wonderful wish! "${profile.wish_prompt || "Your special adventure"}" — our grown-up helpers are preparing every detail with plenty of care and rest.`,
        scene_caption: `${alias} smiles brightly as their custom wish adventure begins.`,
      },
    };

    setPlan(updatedPlan);
    setIsComposing(false);
  };

  const handleToggleSafetyFlag = (flagId: string) => {
    setExportMessage(null);
    setPlan((prev) => ({
      ...prev,
      safety_flags: prev.safety_flags.map((f) =>
        f.id === flagId ? { ...f, acknowledged: !f.acknowledged } : f
      ),
    }));
  };

  const handleToggleStepApproval = (stepNumber: number) => {
    setExportMessage(null);
    setPlan((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.step_number === stepNumber
          ? {
              ...s,
              approval_status:
                s.approval_status === "APPROVED"
                  ? "PENDING_APPROVAL"
                  : "APPROVED",
            }
          : s
      ),
    }));
  };

  const handleToggleDraftApproval = (draftId: string) => {
    setExportMessage(null);
    setPlan((prev) => ({
      ...prev,
      outreach_drafts: prev.outreach_drafts.map((d) =>
        d.id === draftId ? { ...d, approved: !d.approved } : d
      ),
    }));
  };

  const handleApproveRemainingAndExport = () => {
    const approvedPlan: FulfillmentPlan = {
      ...plan,
      overall_status: "APPROVED",
      safety_flags: plan.safety_flags.map((f) => ({ ...f, acknowledged: true })),
      steps: plan.steps.map((s) => ({ ...s, approval_status: "APPROVED" })),
      outreach_drafts: plan.outreach_drafts.map((d) => ({
        ...d,
        approved: true,
      })),
    };
    setPlan(approvedPlan);

    const md = [
      `# Make a Wish — Approved Fulfillment Brief`,
      `**Child Alias:** ${approvedPlan.profile.child_alias} (Age ${approvedPlan.profile.age})`,
      `**Estimated Total:** $${approvedPlan.total_estimated_usd.toLocaleString()}`,
      `**Gate Status:** APPROVED`,
      ``,
      `## Steps`,
      ...approvedPlan.steps.map(
        (s) =>
          `- **Step ${s.step_number}: ${s.title}** (${s.coordinator_role}) — $${s.step_total_usd.toLocaleString()}`
      ),
    ].join("\n");

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wish-plan-${approvedPlan.profile.child_alias
      .toLowerCase()
      .replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);

    setExportMessage("All items approved & local Markdown brief downloaded.");
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <HeaderBar />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PresetGrid
            presets={WISH_PRESETS}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
          />
        </div>
        <div className="lg:col-span-5">
          <WishComposerForm
            profile={profile}
            onChange={setProfile}
            onCompose={handleCompose}
            onReset={handleReset}
            isComposing={isComposing}
          />
        </div>
      </section>

      <ComparisonBanner plan={plan} />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChildKeepsakeRail
            plan={plan}
            imageUrl="/images/maya-keepsake.svg"
          />
        </div>
        <div className="lg:col-span-7">
          <GrownUpHelperRail
            plan={plan}
            onToggleSafetyFlag={handleToggleSafetyFlag}
            onToggleStepApproval={handleToggleStepApproval}
            onToggleDraftApproval={handleToggleDraftApproval}
            onApproveRemainingAndExport={handleApproveRemainingAndExport}
            exportMessage={exportMessage}
          />
        </div>
      </section>
    </main>
  );
}
