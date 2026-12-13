import type { FulfillmentPlan } from "@/types/wish";

export interface WishThreadRecord {
  threadId: string;
  status:
    | "status=intake"
    | "status=planning"
    | "status=drafting"
    | "status=awaiting-approval"
    | "status=approved";
  plan: FulfillmentPlan;
  updatedAt: string;
}

const globalForStore = globalThis as unknown as {
  __wishThreads?: Map<string, WishThreadRecord>;
};

const threads =
  globalForStore.__wishThreads ?? new Map<string, WishThreadRecord>();

if (!globalForStore.__wishThreads) {
  globalForStore.__wishThreads = threads;
}

export function saveWishThread(record: WishThreadRecord): void {
  threads.set(record.threadId, record);
}

export function getWishThread(threadId: string): WishThreadRecord | undefined {
  return threads.get(threadId);
}
