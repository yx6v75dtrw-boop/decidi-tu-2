"use client";

import { DecisionDraft, WhatIfSummary, computeWhatIf } from "@/lib/decision";

export function WhatIfCard({ draft }: { draft: DecisionDraft }) {
  const info: WhatIfSummary = computeWhatIf(draft);

  return (
    <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">What-if (sensibilità)</h3>
          <p className="mt-1 text-xs text-slate-300">
            Quanto deve cambiare un peso per ribaltare la scelta. 100% deterministico.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200">
          Robustezza: <span className="font-semibold">{info.robustness}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {info.rows.map((r) => (
          <div key={r.criterionId} className="rounded-2xl border border-slate-800 bg-slate-950/40 p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">{r.label}</div>
              <div className="text-xs text-slate-300">
                peso attuale: <span className="font-semibold text-slate-100">{r.currentWeight}</span>
              </div>
            </div>
            <div className="mt-2 text-sm text-slate-300">{r.message}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
