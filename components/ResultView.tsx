"use client";

import { WhatIfCard } from "@/components/WhatIfCard";
import { DecisionDraft, DecisionResult } from "@/lib/decision";

function Bar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-3 w-full rounded-full bg-slate-800">
      <div
        className="h-3 rounded-full bg-slate-100"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ResultView({
  draft,
  result,
  onRestart,
}: {
  draft: DecisionDraft;
  result: DecisionResult;
  onRestart: () => void;
}) {
  const maxScore = Math.max(result.scoreA, result.scoreB);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <h2 className="text-base font-semibold">Risultato</h2>
      <p className="mt-1 text-sm text-slate-300">
        Il risultato dipende solo dai pesi e dai voti che hai inserito.
      </p>

      {/* Totali */}
      <div className="mt-4 grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-3">
        <div className="grid gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">
              {draft.optionA || "Opzione A"}
            </span>
            <span className="font-semibold">{result.scoreA}</span>
          </div>
          <Bar value={result.scoreA} max={maxScore} />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">
              {draft.optionB || "Opzione B"}
            </span>
            <span className="font-semibold">{result.scoreB}</span>
          </div>
          <Bar value={result.scoreB} max={maxScore} />
        </div>

        <div className="mt-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-sm">
          <div className="font-semibold">
            {result.winner === "A"
              ? "Vince Opzione A"
              : result.winner === "B"
              ? "Vince Opzione B"
              : "Pareggio"}
          </div>
          <div className="mt-1 text-slate-300">
            {result.explanation}
          </div>
        </div>
      </div>

      {/* Dettaglio per criterio */}
      <div className="mt-5">
        <h3 className="text-sm font-semibold">Dettaglio per criterio</h3>
        <div className="mt-3 grid gap-3">
          {result.breakdown.map((b) => (
            <div
              key={b.criterionId}
              className="rounded-2xl border border-slate-800 bg-slate-950/40 p-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{b.label}</div>
                  <div className="text-xs text-slate-300">
                    Peso: <span className="font-semibold">{b.weight}</span>
                  </div>
                </div>
                <div className="text-xs text-slate-300">
                  A: <span className="font-semibold">{b.contribA}</span> · B:{" "}
                  <span className="font-semibold">{b.contribB}</span>
                </div>
              </div>

              <div className="mt-3 grid gap-2">
                <Bar value={b.contribA} max={Math.max(b.contribA, b.contribB)} />
                <Bar value={b.contribB} max={Math.max(b.contribA, b.contribB)} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <WhatIfCard draft={draft} />

      <button
        onClick={onRestart}
        className="mt-5 w-full rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950"
      >

        Nuova decisione
      </button>
    </section>
  );
}
