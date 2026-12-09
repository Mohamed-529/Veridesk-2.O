import { ResearchResponse, ShockResult } from "./types";

export async function fetchResearch(companyId: string): Promise<ResearchResponse> {
  const res = await fetch(`/api/research/${encodeURIComponent(companyId)}`);
  if (!res.ok) {
    throw new Error(`Failed to load research for ${companyId}`);
  }
  return res.json();
}

export async function submitMarketShock(
  companyId: string,
  feedText: string
): Promise<ShockResult> {
  const res = await fetch("/api/shock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company_id: companyId, feed_text: feedText }),
  });
  if (!res.ok) {
    throw new Error("Failed to execute market shock");
  }
  return res.json();
}
