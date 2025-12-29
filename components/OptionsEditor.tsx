"use client";

import { DecisionDraft } from "@/lib/decision";

export function OptionsEditor({
  draft,
  onChange,
  onNext,
}: {
  draft: DecisionDraft;
  onChange: (d: DecisionDraft) => void;
  onNext: () => void;
}) {
  const canProceed = draft.optionA.trim() !== "" && draft.optionB.trim() !== "";

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <h2 className="text-base font-semibold">Opzioni</h2>
      <p className="mt-1 text-sm text-slate-300">
        Inserisci due alternative da confrontare.
      </p>

      <div className="mt-4 grid gap-3">
        <label className="grid gap-2">
          <span className="text-sm font-medium">Opzione A</span>
          <input
            value={draft.optionA}
            onChange={(e) =>
              onChange({ ...draft, optionA: e.target.value })
            }
            placeholder="Es. Accettare lavoro a Milano"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-slate-100 paceholder:text-slate-500 caret-slate-100 outline-none focus:border-slate-500"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-medium">Opzione B</span>
          <input
            value={draft.optionB}
            onChange={(e) =>
              onChange({ ...draft, optionB: e.target.value })
            }
            placeholder="Es. Restare dove sono"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-slate-100 paceholder:text-slate-500 caret-slate-100 outline-none focus:border-slate-500"
          />
        </label>
      </div>

      <button
        onClick={onNext}
        disabled={!canProceed}
        className="mt-5 w-full rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-40"
      >
        Continua
      </button>
    </section>
  );
}
