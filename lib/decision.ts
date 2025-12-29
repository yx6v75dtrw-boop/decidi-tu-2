export type Step = "options" | "criteria" | "ratings" | "result";

export type Criterion = {
  id: string;
  label: string;
  hint: string;
  enabled: boolean;
  weight: number; // 0-10
};

export type Ratings = Record<string, { A: number; B: number }>; // 1-5

export type DecisionDraft = {
  optionA: string;
  optionB: string;
  criteria: Criterion[];
  ratings: Ratings;
};

export type BreakdownRow = {
  criterionId: string;
  label: string;
  weight: number;
  ratingA: number;
  ratingB: number;
  contribA: number;
  contribB: number;
  delta: number; // contribA - contribB
};

export type DecisionResult = {
  scoreA: number;
  scoreB: number;
  winner: "A" | "B" | "TIE";
  explanation: string;
  breakdown: BreakdownRow[];
};

export const DEFAULT_CRITERIA: Criterion[] = [
  { id: "money", label: "Soldi", hint: "Costi/benefici economici", enabled: true, weight: 7 },
  { id: "time", label: "Tempo", hint: "Tempo richiesto e flessibilità", enabled: true, weight: 6 },
  { id: "stress", label: "Stress", hint: "Carico mentale e fatica", enabled: true, weight: 7 },
  { id: "risk", label: "Rischio", hint: "Incertezza e possibilità di esiti negativi", enabled: true, weight: 6 },
  { id: "wellbeing", label: "Benessere", hint: "Serenità e qualità della vita", enabled: true, weight: 8 },
  { id: "growth", label: "Crescita futura", hint: "Opportunità e prospettive nel tempo", enabled: true, weight: 7 },
];

export function createEmptyDraft(criteria: Criterion[]): DecisionDraft {
  const ratings: Ratings = {};
  for (const c of criteria) {
    ratings[c.id] = { A: 3, B: 3 };
  }
  return {
    optionA: "",
    optionB: "",
    criteria: criteria.map((c) => ({ ...c })),
    ratings,
  };
}

export function computeResult(draft: DecisionDraft): DecisionResult {
  const active = draft.criteria.filter((c) => c.enabled);

  const breakdown: BreakdownRow[] = active.map((c) => {
    const r = draft.ratings[c.id] ?? { A: 3, B: 3 };
    const weight = Number.isFinite(c.weight) ? c.weight : 0;
    const ratingA = clampInt(r.A, 1, 5);
    const ratingB = clampInt(r.B, 1, 5);
    const contribA = weight * ratingA;
    const contribB = weight * ratingB;
    return {
      criterionId: c.id,
      label: c.label,
      weight,
      ratingA,
      ratingB,
      contribA,
      contribB,
      delta: contribA - contribB,
    };
  });

  const scoreA = round1(breakdown.reduce((s, b) => s + b.contribA, 0));
  const scoreB = round1(breakdown.reduce((s, b) => s + b.contribB, 0));

  let winner: "A" | "B" | "TIE" = "TIE";
  if (scoreA > scoreB) winner = "A";
  else if (scoreB > scoreA) winner = "B";

  const explanation = buildExplanation(draft, winner, breakdown);

  return {
    scoreA,
    scoreB,
    winner,
    explanation,
    breakdown: breakdown.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
  };
}

function buildExplanation(draft: DecisionDraft, winner: "A" | "B" | "TIE", breakdown: BreakdownRow[]): string {
  if (breakdown.length === 0) return "Attiva almeno un criterio per ottenere un risultato.";

  const top = breakdown.slice(0, 3);

  if (winner === "TIE") {
    return "È un pareggio: con i pesi e i punteggi attuali, le opzioni risultano equivalenti. Prova a rivedere i pesi per distinguere meglio.";
  }

  const positive = top.filter((x) => (winner === "A" ? x.delta > 0 : x.delta < 0));
  const negative = top.filter((x) => (winner === "A" ? x.delta < 0 : x.delta > 0));

  const posText =
    positive.length > 0
      ? `Vince soprattutto per ${positive.map((p) => p.label.toLowerCase()).join(", ")}.`
      : "Vince per un vantaggio distribuito su più criteri.";

  const negText =
    negative.length > 0
      ? `L’altra opzione è migliore su ${negative.map((n) => n.label.toLowerCase()).join(", ")}, ma pesa meno nel totale (o è compensata altrove).`
      : "Non emergono criteri in cui l’altra opzione sia nettamente migliore.";

  const optA = draft.optionA?.trim() || "Opzione A";
  const optB = draft.optionB?.trim() || "Opzione B";
  const winningOption = winner === "A" ? optA : optB;
  const losingOption = winner === "A" ? optB : optA;

  return `In base ai pesi che hai scelto, risulta più coerente “${winningOption}” rispetto a “${losingOption}”. ${posText} ${negText}`;
}

function clampInt(v: number, min: number, max: number) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function round1(v: number) {
  return Math.round(v * 10) / 10;
}
export type WhatIfRow = {
  criterionId: string;
  label: string;
  currentWeight: number;
  deltaPerUnitWeight: number; // d_k = rA - rB
  requiredWeightToTie: number | null; // w* (può essere null se d_k = 0)
  withinRange: boolean; // w* dentro [0,10]
  message: string;
};

export type WhatIfSummary = {
  currentDelta: number; // SA - SB
  winner: "A" | "B" | "TIE";
  rows: WhatIfRow[];
  robustness: "ROBUSTA" | "FRAGILE" | "MEDIA";
};

export function computeWhatIf(draft: DecisionDraft): WhatIfSummary {
  const res = computeResult(draft);

  // Delta totale: SA - SB
  const currentDelta = round1(res.scoreA - res.scoreB);

  const winner: "A" | "B" | "TIE" = res.winner;

  const rows: WhatIfRow[] = res.breakdown.map((b) => {
    const d = b.ratingA - b.ratingB; // d_k
    const w = b.weight;

    if (d === 0) {
      return {
        criterionId: b.criterionId,
        label: b.label,
        currentWeight: w,
        deltaPerUnitWeight: d,
        requiredWeightToTie: null,
        withinRange: false,
        message: "Non incide: A e B hanno lo stesso voto su questo criterio.",
      };
    }

    // Delta degli altri criteri: Δ_others = Δ - w*d
    const deltaOthers = round1(currentDelta - w * d);

    // Soglia w* per arrivare a Δ=0: w* = -Δ_others / d
    const wStar = -deltaOthers / d;

    const wStarRounded = round1(wStar);
    const withinRange = wStarRounded >= 0 && wStarRounded <= 10;

    // Messaggio user-friendly
    let message = "";

    // Se siamo già in pareggio, spiega che cambiare può rompere il tie
    if (winner === "TIE") {
      message = withinRange
        ? `Se porti il peso a circa ${wStarRounded}, questo criterio può creare un vantaggio netto.`
        : "Anche variando il peso entro 0–10, da solo non crea un vantaggio netto.";
    } else {
      // Quanto serve cambiare il peso attuale verso w*?
      const direction = wStarRounded > w ? "alzare" : "abbassare";
      const diff = round1(Math.abs(wStarRounded - w));

      if (!withinRange) {
        // Valuta se anche agli estremi non si ribalta
        const at0 = round1(deltaOthers + 0 * d);
        const at10 = round1(deltaOthers + 10 * d);

        const flipsAt0 =
          (winner === "A" && at0 < 0) || (winner === "B" && at0 > 0);
        const flipsAt10 =
          (winner === "A" && at10 < 0) || (winner === "B" && at10 > 0);

        if (!flipsAt0 && !flipsAt10) {
          message = "Anche portando il peso a 0 o 10, questo criterio da solo non ribalta la scelta.";
        } else {
          // In teoria dovrebbe essere raro con i rounding, ma copriamo il caso
          message = "Questo criterio può ribaltare la scelta solo a un estremo (0 o 10).";
        }
      } else {
        message = `Per ribaltare la scelta, dovresti ${direction} il peso da ${w} a ~${wStarRounded} (Δ peso ≈ ${diff}).`;
      }
    }

    return {
      criterionId: b.criterionId,
      label: b.label,
      currentWeight: w,
      deltaPerUnitWeight: d,
      requiredWeightToTie: wStarRounded,
      withinRange,
      message,
    };
  });

  // Robustezza: se esiste un criterio con w* vicino al peso attuale → fragile
  // Heuristica semplice e utile:
  // - FRAGILE: almeno 1 criterio ribalta con Δ peso <= 2
  // - MEDIA: almeno 1 criterio ribalta con Δ peso <= 4
  // - ROBUSTA: altrimenti
  let robustness: "ROBUSTA" | "FRAGILE" | "MEDIA" = "ROBUSTA";
  const diffs = rows
    .filter((r) => r.requiredWeightToTie !== null && r.withinRange)
    .map((r) => Math.abs((r.requiredWeightToTie as number) - r.currentWeight));

  if (diffs.some((x) => x <= 2)) robustness = "FRAGILE";
  else if (diffs.some((x) => x <= 4)) robustness = "MEDIA";

  return { currentDelta, winner, rows, robustness };
}
