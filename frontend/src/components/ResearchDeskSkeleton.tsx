import React from "react";

interface ResearchDeskSkeletonProps {
  companyId?: string;
}

export const ResearchDeskSkeleton: React.FC<ResearchDeskSkeletonProps> = ({ companyId }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={companyId ? `Loading research for ${companyId}` : "Loading module"}
      className="space-y-4"
    >
      {/* Top status bar */}
      <div className="bg-[#FFFFFF] border-2 border-[#1C1917] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#115E59] animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-wider text-[#1C1917] font-semibold">
            {companyId
              ? `Auditing Live Filings & Zero-Trust Courtroom for ${companyId}...`
              : "Loading Research Module..."}
          </span>
        </div>
        <div className="h-3 w-24 bg-[#E7E2D8] animate-pulse" />
      </div>

      {/* 3-Column Courtroom Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { accent: "bg-[#115E59]" },
          { accent: "bg-[#C2410C]" },
          { accent: "bg-[#CA8A04]" },
        ].map((col, idx) => (
          <div
            key={idx}
            className="bg-[#FFFFFF] border-2 border-[#1C1917] p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-32 bg-[#E7E2D8] animate-pulse" />
              <div className="h-6 w-24 border border-[#1C1917] bg-[#FAF6F0] animate-pulse" />
            </div>
            <div className="h-1.5 w-full bg-[#FAF6F0] overflow-hidden">
              <div className={`h-full w-2/3 ${col.accent} opacity-40 animate-pulse`} />
            </div>
            <div className="space-y-3">
              {[0, 1, 2].map((card) => (
                <div
                  key={card}
                  className="border border-[#1C1917] bg-[#FAF6F0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-28 bg-[#E7E2D8] animate-pulse" />
                    <div className="h-3 w-40 bg-[#E7E2D8] animate-pulse" />
                  </div>
                  <div className="h-6 w-20 bg-[#E7E2D8] animate-pulse shrink-0" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom 2-Column Verdict & Glassbox Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#1C1917] p-4 space-y-3">
          <div className="h-5 w-36 bg-[#E7E2D8] animate-pulse" />
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-full border-4 border-[#E7E2D8] animate-pulse shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-44 bg-[#E7E2D8] animate-pulse" />
              <div className="h-3 w-full bg-[#E7E2D8] animate-pulse" />
              <div className="h-3 w-4/5 bg-[#E7E2D8] animate-pulse" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 bg-[#FFFFFF] border-2 border-[#1C1917] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-5 w-44 bg-[#E7E2D8] animate-pulse" />
            <div className="h-4 w-32 bg-[#E7E2D8] animate-pulse" />
          </div>
          <div className="h-24 w-full border border-[#1C1917] bg-[#FAF6F0] animate-pulse" />
        </div>
      </div>
    </div>
  );
};
