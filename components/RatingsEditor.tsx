"use client";

import { DecisionDraft } from "@/lib/decision";

export function RatingsEditor({
  draft,
  onChange,
  onBack,
  onNext,
}: {
  draft: DecisionDraft;
  onChange: (d: DecisionDraft) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const activeCriteria = draft.criteria.filter((c) => c.enabled);

  function setRating(
    criterionId: string,
    which: "A" | "B",
    value: number
  ) {
    const nextRatings = { ...draft.ratings };
    const existing = nextRatings[criterionId] ?? { A: 3, B: 3 };
    nextRatings[criterionId] = { ...existing, [which]: value };
    onChange({ ...draft, ratings: nextRatings });
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <h2 className="text-base font-semibold">Valutazioni</h2>
      <p className="mt-1 text-sm text-slate-300">
        Per ogni criterio attivo assegna un voto da 1 (pessimo) a 5 (ottimo).
      </p>

      <div className="mt-4 grid gap-4">
        {activeCriteria.map((c) => {
          const r = draft.ratings[c.id] ?? { A: 3, B: 3 };
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-800 bg-slate-950/40 p-3"
            >
              <div className="text-sm font-semibold">{c.label}</div>

              <div className="mt-3 grid gap-3">
                {/* Opzione A */}
                <div>
                  <div className="mb-1 text-xs text-slate-300">
                    {draft.optionA || "Opzione A"}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={r.A}
                      onChange={(e) =>
                        setRating(c.id, "A", Number(e.target.value))
                      }
                      className="w-full"
                    />
                    <span className="w-8 text-right text-sm font-semibold">
                      {r.A}
                    </span>
                  </div>
                </div>

                {/* Opzione B */}
                <div>
                  <div className="mb-1 text-xs text-slate-300">
                    {draft.optionB || "Opzione B"}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={r.B}
                      onChange={(e) =>
                        setRating(c.id, "B", Number(e.target.value))
                      }
                      className="w-full"
                    />
                    <span className="w-8 text-right text-sm font-semibold">
                      {r.B}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={onBack}
          className="w-1/2 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm font-medium"
        >
          Indietro
        </button>

        <button
          onClick={onNext}
          className="w-1/2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950"
        >
          Vedi risultato
        </button>
      </div>
    </section>
  );
}
