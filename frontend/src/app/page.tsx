"use client";

import { useState } from "react";
import { HeaderBar } from "@/components/HeaderBar";
import { PresetGrid } from "@/components/PresetGrid";
import { WishComposerForm } from "@/components/WishComposerForm";
import { ComparisonBanner } from "@/components/ComparisonBanner";
import {
  VercelBoardActivity,
  type BoardAgentEvent,
} from "@/components/VercelBoardActivity";
import { ChildKeepsakeRail } from "@/components/ChildKeepsakeRail";
import { GrownUpHelperRail } from "@/components/GrownUpHelperRail";
import { MAYA_PLAN, WISH_PRESETS, type WishPreset } from "@/lib/presets";
import type { FulfillmentPlan, WishProfile } from "@/types/wish";

export default function HomePage() {
  const [activePresetId, setActivePresetId] = useState<string>("maya");
  const [threadId, setThreadId] = useState<string>("preset-maya");
  const [profile, setProfile] = useState<WishProfile>(MAYA_PLAN.profile);
  const [plan, setPlan] = useState<FulfillmentPlan>(MAYA_PLAN);
  const [isComposing, setIsComposing] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(
    null
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [boardEvents, setBoardEvents] = useState<BoardAgentEvent[]>([]);
  const [showBoardTransactions, setShowBoardTransactions] = useState(false);

  const handleSelectPreset = (preset: WishPreset) => {
    setActivePresetId(preset.id);
    setThreadId(`preset-${preset.id}`);
    setProfile(preset.profile);
    setPlan(preset.plan);
    setImageError(null);
    setExportMessage(null);
  };

  const handleReset = () => {
    setActivePresetId("");
    setImageError(null);
    setExportMessage(null);
    setBoardEvents([]);
    setShowBoardTransactions(false);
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

  const handleCompose = async () => {
    setIsComposing(true);
    setExportMessage(null);
    setBoardEvents([]);
    setShowBoardTransactions(true);

    try {
      const alias = profile.child_alias.trim() || "Little Star";
      const wishPrompt =
        profile.wish_prompt.trim() || "A gentle, magical wish adventure";

      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          child_alias: alias,
          age: profile.age,
          wish_prompt: wishPrompt,
          medical_allergy_notes: profile.medical_allergy_notes,
          mobility_notes: profile.mobility_notes,
        }),
      });

      if (!response.ok) {
        const err = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setExportMessage(
          err.error ?? "Failed to compose wish plan with agents."
        );
        return;
      }

      const data = (await response.json()) as {
        threadId: string;
        plan: FulfillmentPlan;
      };
      setThreadId(data.threadId);
      setPlan(data.plan);
      setGeneratedImageUrl(null);
      setImageError(null);

      void fetch("/api/wishes/illustration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: data.plan.child_keepsake.illustration_prompt,
          wish_id: data.plan.profile.wish_id,
        }),
      })
        .then(async (imgRes) => {
          const imgData = (await imgRes.json().catch(() => ({}))) as {
            imageUrl?: string;
            error?: string;
          };
          if (!imgRes.ok) {
            setImageError(
              imgData.error ||
                `Image generation failed (HTTP ${imgRes.status}).`
            );
            return;
          }
          if (imgData.imageUrl) {
            setGeneratedImageUrl(imgData.imageUrl);
          } else {
            setImageError("No image URL returned by illustration API.");
          }
        })
        .catch(() => {
          setImageError("Network error while generating keepsake illustration.");
        });
      setProfile(data.plan.profile);
    } catch {
      setExportMessage("Network error while contacting wish agents.");
    } finally {
      setIsComposing(false);
    }
  };

  const syncApprovalWithBoard = async (
    updatedPlan: FulfillmentPlan,
    action: {
      type: "safety_flag" | "step" | "draft";
      targetId: string | number;
      approved: boolean;
    }
  ) => {
    try {
      const response = await fetch(`/api/wishes/${threadId}/approval`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: updatedPlan, action }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as {
        plan?: FulfillmentPlan;
        agentEvent?: BoardAgentEvent;
      };
      if (data.plan) {
        setPlan(data.plan);
      }
      if (data.agentEvent) {
        const event = data.agentEvent;
        setBoardEvents((prev) => [...prev, event]);
      }
    } catch {
      // Keep optimistic UI state if network fails
    }
  };

  const handleToggleSafetyFlag = (flagId: string) => {
    setExportMessage(null);
    const target = plan.safety_flags.find((f) => f.id === flagId);
    const nextApproved = target ? !target.acknowledged : true;
    const updatedPlan: FulfillmentPlan = {
      ...plan,
      safety_flags: plan.safety_flags.map((f) =>
        f.id === flagId ? { ...f, acknowledged: nextApproved } : f
      ),
    };
    setPlan(updatedPlan);
    void syncApprovalWithBoard(updatedPlan, {
      type: "safety_flag",
      targetId: flagId,
      approved: nextApproved,
    });
  };

  const handleToggleStepApproval = (stepNumber: number) => {
    setExportMessage(null);
    const target = plan.steps.find((s) => s.step_number === stepNumber);
    const nextApproved = target ? target.approval_status !== "APPROVED" : true;
    const updatedPlan: FulfillmentPlan = {
      ...plan,
      steps: plan.steps.map((s) =>
        s.step_number === stepNumber
          ? {
              ...s,
              approval_status: nextApproved ? "APPROVED" : "PENDING_APPROVAL",
            }
          : s
      ),
    };
    setPlan(updatedPlan);
    void syncApprovalWithBoard(updatedPlan, {
      type: "step",
      targetId: stepNumber,
      approved: nextApproved,
    });
  };

  const handleToggleDraftApproval = (draftId: string) => {
    setExportMessage(null);
    const target = plan.outreach_drafts.find((d) => d.id === draftId);
    const nextApproved = target ? !target.approved : true;
    const updatedPlan: FulfillmentPlan = {
      ...plan,
      outreach_drafts: plan.outreach_drafts.map((d) =>
        d.id === draftId ? { ...d, approved: nextApproved } : d
      ),
    };
    setPlan(updatedPlan);
    void syncApprovalWithBoard(updatedPlan, {
      type: "draft",
      targetId: draftId,
      approved: nextApproved,
    });
  };

  const handleApproveRemainingAndExport = async () => {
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

    try {
      const response = await fetch(`/api/wishes/${threadId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(approvedPlan),
      });

      const data = (await response.json()) as {
        markdown?: string;
        error?: string;
      };

      if (!response.ok || !data.markdown) {
        setExportMessage(data.error ?? "Gatekeeper rejected export.");
        return;
      }

      const blob = new Blob([data.markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wish-plan-${approvedPlan.profile.child_alias
        .toLowerCase()
        .replace(/\s+/g, "-")}.md`;
      a.click();
      URL.revokeObjectURL(url);

      setExportMessage("All items approved & Markdown brief downloaded.");
    } catch {
      setExportMessage("Network error while exporting approved brief.");
    }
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

      <VercelBoardActivity
        plan={plan}
        threadId={threadId}
        events={boardEvents}
        showTransactions={showBoardTransactions}
      />

      {showBoardTransactions && (
        <>
          <ComparisonBanner plan={plan} />

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ChildKeepsakeRail
                plan={plan}
                imageError={imageError}
                imageUrl={
                  plan.profile.wish_id === "wish_maya_starlight"
                    ? "/images/keepsake-maya.jpg"
                    : plan.profile.wish_id === "wish_leo_comet"
                      ? "/images/keepsake-leo.jpg"
                      : plan.profile.wish_id === "wish_aisha_snowflake"
                        ? "/images/keepsake-aisha.jpg"
                        : plan.profile.wish_id === "wish_pippin_bull"
                          ? "/images/keepsake-pippin.jpg"
                          : generatedImageUrl
                }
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
        </>
      )}
    </main>
  );
}
