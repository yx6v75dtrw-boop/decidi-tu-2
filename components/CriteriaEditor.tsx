"use client";

import { DecisionDraft } from "@/lib/decision";

export function CriteriaEditor({
  draft,
  onChange,
  onNext,
  onBack,
}: {
  draft: DecisionDraft;
  onChange: (d: DecisionDraft) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const activeCount = draft.criteria.filter((c) => c.enabled).length;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <h2 className="text-base font-semibold">Criteri e pesi</h2>
      <p className="mt-1 text-sm text-slate-300">
        Attiva i criteri rilevanti e assegna un peso (0–10).
      </p>

      <div className="mt-4 grid gap-3">
        {draft.criteria.map((c, idx) => (
          <div key={c.id} className="rounded-2xl border border-slate-800 bg-slate-950/40 p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">{c.label}</div>
                <div className="text-xs text-slate-300">{c.hint}</div>
              </div>

              <button
                onClick={() => {
                  const next = [...draft.criteria];
                  next[idx] = { ...next[idx], enabled: !next[idx].enabled };
                  onChange({ ...draft, criteria: next });
                }}
                className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                  c.enabled
                    ? "border-slate-200 bg-slate-100 text-slate-950"
                    : "border-slate-800 bg-slate-950 text-slate-200"
                }`}
              >
                {c.enabled ? "Attivo" : "Off"}
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="w-10 text-xs text-slate-300">Peso</span>
              <input
                type="range"
                min={0}
                max={10}
                value={c.weight}
                disabled={!c.enabled}
                onChange={(e) => {
                  const next = [...draft.criteria];
                  next[idx] = { ...next[idx], weight: Number(e.target.value) };
                  onChange({ ...draft, criteria: next });
                }}
                className="w-full"
              />
              <span className="w-10 text-right text-sm font-semibold">{c.weight}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-3">
        <button
          onClick={onBack}
          className="w-1/2 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm font-medium"
        >
          Indietro
        </button>

        <button
          onClick={onNext}
          disabled={activeCount === 0}
          className="w-1/2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-40"
        >
          Continua
        </button>
      </div>
    </section>
  );
}
