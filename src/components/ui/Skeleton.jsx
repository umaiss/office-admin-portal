import React from "react";

/** Base shimmering block — compose the shapes below from this. */
function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-surface-container-high ${className}`} />;
}

/** A row of skeleton KPI cards, matching StatCard's shape. */
export function SkeletonStatCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg">
          <div className="flex items-center justify-between mb-4">
            <Bone className="h-3 w-24" />
            <Bone className="h-8 w-8 rounded-full" />
          </div>
          <Bone className="h-7 w-20 mb-2" />
          <Bone className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

/** Skeleton rows for a table body — pass the same column count as the real table. */
export function SkeletonRows({ columns = 6, rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: columns }).map((__, c) => (
            <td key={c} className="py-4 px-4">
              <Bone className={`h-4 ${c === 0 ? "w-16" : "w-full max-w-[140px]"}`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Skeleton list items for activity feeds / cards. */
export function SkeletonList({ rows = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-start gap-3">
          <Bone className="h-8 w-8 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Bone className="h-3 w-1/3" />
            <Bone className="h-3.5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Bone;
