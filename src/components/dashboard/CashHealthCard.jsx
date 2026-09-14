import React from "react";
import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";

const money = (v) => `PKR ${Number(v || 0).toLocaleString()}`;

/**
 * Hero card — how much of this month's available cash is left, as a radial
 * gauge (Bankio-style "Investment Performance" ring) instead of yet another
 * flat number tile. Real data: derived from the same monthly summary the
 * Petty Cash page uses (openingBalance + totalExpenses + remainingBalance).
 */
export default function CashHealthCard({ summary }) {
  const opening = Number(summary?.openingBalance || 0);
  const used = Number(summary?.totalExpenses || 0);
  const remaining = Number(summary?.remainingBalance || 0);
  const available = remaining + used;
  const percentRemaining = available > 0 ? Math.round((remaining / available) * 100) : 0;
  const data = [{ value: percentRemaining, fill: "#c81e3a" }];

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-headline-sm text-headline-sm text-on-surface">Petty Cash Health</p>
          <p className="text-xs text-secondary mt-0.5">This month's available cash remaining</p>
        </div>
        <span className="w-8 h-8 rounded-full bg-primary-container/10 text-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center relative my-2">
        <div className="w-40 h-40 relative">
          <RadialBarChart width={160} height={160} innerRadius="72%" outerRadius="100%" barSize={12} data={data} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar background={{ fill: "#f2f4f6" }} dataKey="value" cornerRadius={8} />
          </RadialBarChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-headline-lg text-headline-lg text-on-surface">{summary ? `${percentRemaining}%` : "—"}</span>
            <span className="text-[11px] text-secondary">remaining</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-3 border-t border-outline-variant">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-secondary"><span className="w-2 h-2 rounded-full bg-info" />Available</span>
          <span className="font-mono-sm text-on-surface">{summary ? money(available) : "—"}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-secondary"><span className="w-2 h-2 rounded-full bg-warning" />Used</span>
          <span className="font-mono-sm text-on-surface">{summary ? money(used) : "—"}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-secondary"><span className="w-2 h-2 rounded-full bg-error" />Remaining</span>
          <span className="font-mono-sm text-on-surface font-semibold">{summary ? money(remaining) : "—"}</span>
        </div>
      </div>
    </div>
  );
}
