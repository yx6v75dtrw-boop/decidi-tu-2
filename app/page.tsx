"use client";

import { ResultView } from "@/components/ResultView";
import { RatingsEditor } from "@/components/RatingsEditor";
import { CriteriaEditor } from "@/components/CriteriaEditor";
import { useMemo, useState } from "react";
import { OptionsEditor } from "@/components/OptionsEditor";
import { DEFAULT_CRITERIA, createEmptyDraft, computeResult, Step } from "@/lib/decision";

export default function Home() {
  const [step, setStep] = useState<Step>("options");
  const [draft, setDraft] = useState(() => createEmptyDraft(DEFAULT_CRITERIA));

  const result = useMemo(() => computeResult(draft), [draft]);

  return (
    <main className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Decidi Tu</h1>
        <p className="mt-1 text-sm text-slate-300">
          Mobile-first. Calcolo deterministico, nessuna IA.
        </p>

        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-3 text-sm">
          Step attuale: <span className="font-semibold">{step}</span>
        </div>
      </header>

      {step === "options" && (
        <OptionsEditor
          draft={draft}
          onChange={setDraft}
          onNext={() => setStep("criteria")}
        />
      )}

      {step === "criteria" && (
        <CriteriaEditor
          draft={draft}
          onChange={setDraft}
          onBack={() => setStep("options")}
          onNext={() => setStep("ratings")}
        />
      )}

       {step === "ratings" && (
         <RatingsEditor
           draft={draft}
           onChange={setDraft}
           onBack={() => setStep("criteria")}
           onNext={() => setStep("result")}
        />
      )}

       {step === "result" && (
         <ResultView
           draft={draft}
           result={result}
           onRestart={() => setStep("options")}
        />
      )}

    </main>
  );
}

