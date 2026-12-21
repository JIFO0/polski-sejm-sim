import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Committee {
  id: string;
  name: string;
  votes: number;
  color: string;
}

interface Preset {
  id: string;
  label: string;
  description: string;
  mandates: number;
  committees: Committee[];
}

const PRESETS: Preset[] = [
  {
    id: "classic",
    label: "Przykład bazowy (5 mandatów)",
    description: "Klasyczny podział 5 mandatów między 3 komitety bez remisu ilorazów.",
    mandates: 5,
    committees: [
      { id: "a", name: "Komitet A", votes: 120_000, color: "#F26722" },
      { id: "b", name: "Komitet B", votes: 85_000, color: "#14357F" },
      { id: "c", name: "Komitet C", votes: 42_000, color: "#2E7D32" },
    ],
  },
  {
    id: "tie",
    label: "Remis ilorazów (art. 232 § 2)",
    description:
      "Gdy dwa lub więcej komitetów ma identyczny iloraz (tu 40 000), pierwszeństwo ma komitet z większą liczbą głosów w okręgu.",
    mandates: 5,
    committees: [
      { id: "a", name: "Komitet A", votes: 120_000, color: "#F26722" },
      { id: "b", name: "Komitet B", votes: 80_000, color: "#14357F" },
      { id: "c", name: "Komitet C", votes: 40_000, color: "#2E7D32" },
    ],
  },
  {
    id: "small-district",
    label: "Mały okręg (7 mandatów)",
    description:
      "W 7-mandatowym okręgu komitet z ok. 10% głosów może nie zdobyć ani jednego mandatu przez naturalny próg.",
    mandates: 7,
    committees: [
      { id: "a", name: "Komitet A", votes: 140_000, color: "#F26722" },
      { id: "b", name: "Komitet B", votes: 110_000, color: "#14357F" },
      { id: "c", name: "Komitet C", votes: 55_000, color: "#111B3B" },
      { id: "d", name: "Komitet D", votes: 34_000, color: "#D0021B" },
    ],
  },
];

interface QuotientCell {
  committeeId: string;
  committeeName: string;
  color: string;
  votes: number;
  divisor: number;
  quotient: number;
  rank: number; // 1-based rank across all quotients
}

function allocateByDivisors(
  committees: Committee[],
  mandates: number,
  divisorFn: (step: number) => number,
) {
  const all: QuotientCell[] = [];
  for (const c of committees) {
    if (c.votes <= 0) continue;
    for (let d = 1; d <= mandates; d++) {
      const div = divisorFn(d);
      all.push({
        committeeId: c.id,
        committeeName: c.name,
        color: c.color,
        votes: c.votes,
        divisor: div,
        quotient: c.votes / div,
        rank: 0,
      });
    }
  }
  // Art. 232 § 2 KW: malejąco po ilorazie, przy równym ilorazie decyduje większa liczba głosów w okręgu
  all.sort((x, y) => {
    if (Math.abs(y.quotient - x.quotient) > 1e-9) return y.quotient - x.quotient;
    if (y.votes !== x.votes) return y.votes - x.votes;
    return x.divisor - y.divisor;
  });
  all.forEach((cell, idx) => {
    cell.rank = idx + 1;
  });

  const seats: Record<string, number> = Object.fromEntries(committees.map((c) => [c.id, 0]));
  for (const cell of all.slice(0, mandates)) {
    seats[cell.committeeId] = (seats[cell.committeeId] ?? 0) + 1;
  }
  return { ranked: all, seats };
}

export function DhondtVisualizer() {
  const [presetId, setPresetId] = useState<string>("classic");
  const [mandates, setMandates] = useState<number>(PRESETS[0]!.mandates);
  const [committees, setCommittees] = useState<Committee[]>(PRESETS[0]!.committees);
  const [visibleSteps, setVisibleSteps] = useState<number>(PRESETS[0]!.mandates);

  const loadPreset = (p: Preset) => {
    setPresetId(p.id);
    setMandates(p.mandates);
    setCommittees(p.committees.map((c) => ({ ...c })));
    setVisibleSteps(p.mandates);
  };

  const { ranked, seats } = useMemo(
    () => allocateByDivisors(committees, mandates, (d) => d),
    [committees, mandates],
  );

  const sainteLague = useMemo(
    () => allocateByDivisors(committees, mandates, (d) => (d === 1 ? 1.4 : 2 * d - 1)),
    [committees, mandates],
  );

  const totalVotes = useMemo(
    () => committees.reduce((sum, c) => sum + Math.max(0, c.votes), 0),
    [committees],
  );

  const activeStep = Math.min(visibleSteps, mandates);
  const awardedKeys = new Set(
    ranked.slice(0, activeStep).map((cell) => `${cell.committeeId}:${cell.divisor}`),
  );
  const latestCell = activeStep > 0 ? ranked[activeStep - 1] : null;
  const cutoffCell = ranked[mandates - 1] ?? null;
  const runnerUpCell = ranked[mandates] ?? null;

  const maxDivisorToShow = useMemo(() => {
    const maxWonDivisor = Math.max(
      1,
      ...ranked.slice(0, mandates).map((c) => c.divisor),
    );
    return Math.min(mandates, maxWonDivisor + 1);
  }, [ranked, mandates]);

  const currentSeatsAtStep = useMemo(() => {
    const map: Record<string, number> = Object.fromEntries(committees.map((c) => [c.id, 0]));
    for (const cell of ranked.slice(0, activeStep)) {
      map[cell.committeeId] = (map[cell.committeeId] ?? 0) + 1;
    }
    return map;
  }, [committees, ranked, activeStep]);

  const activePreset = PRESETS.find((p) => p.id === presetId);

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-surface/85 p-5 md:p-6 shadow-sm">
      {/* Presety + liczba mandatów */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant={presetId === p.id ? "default" : "outline"}
              className="h-8 text-xs"
              onClick={() => loadPreset(p)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto rounded-lg border border-border bg-background/60 px-3 py-1.5">
          <span className="text-xs font-medium text-muted-foreground">Mandaty w okręgu:</span>
          <button
            type="button"
            className="h-6 w-6 rounded border border-border bg-surface text-xs font-bold hover:bg-muted"
            onClick={() => {
              const next = Math.max(2, mandates - 1);
              setMandates(next);
              setVisibleSteps((v) => Math.min(v, next));
            }}
            aria-label="Zmniejsz liczbę mandatów"
          >
            −
          </button>
          <span className="w-6 text-center font-mono text-sm font-bold text-ink">{mandates}</span>
          <button
            type="button"
            className="h-6 w-6 rounded border border-border bg-surface text-xs font-bold hover:bg-muted"
            onClick={() => {
              const next = Math.min(12, mandates + 1);
              setMandates(next);
              setVisibleSteps(next);
            }}
            aria-label="Zwiększ liczbę mandatów"
          >
            +
          </button>
        </div>
      </div>

      {activePreset ? (
        <p className="text-xs text-muted-foreground">{activePreset.description}</p>
      ) : null}

      {/* Edytowalne głosy komitetów */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {committees.map((c) => {
          const pct = totalVotes > 0 ? (c.votes / totalVotes) * 100 : 0;
          const won = currentSeatsAtStep[c.id] ?? 0;
          return (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-background/70 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="truncate text-xs font-semibold text-ink">{c.name}</span>
                </div>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink">
                  {won} {won === 1 ? "mandat" : won >= 2 && won <= 4 ? "mandaty" : "mandatów"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={c.votes}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setCommittees((prev) =>
                      prev.map((item) => (item.id === c.id ? { ...item, votes: val } : item)),
                    );
                    setPresetId("custom");
                  }}
                  aria-label={`Liczba głosów: ${c.name}`}
                  className="h-8 font-mono text-xs"
                />
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground w-12 text-right">
                  {pct.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pasek podziału mandatów + sterowanie krokami */}
      <div className="space-y-2.5 rounded-xl border border-border/80 bg-background/50 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-ink">
            Przydzielono <span className="font-mono text-primary">{activeStep}</span> z{" "}
            <span className="font-mono">{mandates}</span> mandatów
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={() => setVisibleSteps(0)}
              disabled={activeStep === 0}
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              Wyczyść
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={() => setVisibleSteps((v) => Math.max(0, v - 1))}
              disabled={activeStep === 0}
              aria-label="Poprzedni mandat"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="default"
              className="h-7 px-2.5 text-xs"
              onClick={() => setVisibleSteps((v) => Math.min(mandates, v + 1))}
              disabled={activeStep >= mandates}
            >
              Następny mandat
              <ChevronRight className="ml-1 h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-7 px-2.5 text-xs"
              onClick={() => setVisibleSteps(mandates)}
              disabled={activeStep >= mandates}
            >
              <Play className="mr-1 h-3 w-3" />
              Wszystkie
            </Button>
          </div>
        </div>

        {/* Wizualne sloty mandatów */}
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: mandates }, (_, idx) => {
            const cell = idx < activeStep ? ranked[idx] : null;
            const isLatest = idx === activeStep - 1;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setVisibleSteps(idx + 1)}
                title={
                  cell
                    ? `${idx + 1}. mandat: ${cell.committeeName} (iloraz ${Math.round(cell.quotient).toLocaleString("pl-PL")})`
                    : `Pokaż do ${idx + 1}. mandatu`
                }
                className={`flex h-9 min-w-[2.6rem] flex-1 items-center justify-center rounded-lg border px-2 font-mono text-xs font-bold transition-all ${
                  cell
                    ? "text-white shadow-sm"
                    : "border-dashed border-border bg-surface/50 text-muted-foreground hover:border-primary/50"
                } ${isLatest ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
                style={cell ? { backgroundColor: cell.color, borderColor: cell.color } : undefined}
              >
                {cell ? `${idx + 1}. ${cell.committeeName.replace("Komitet ", "")}` : `${idx + 1}.`}
              </button>
            );
          })}
        </div>

        {latestCell ? (
          <p className="text-xs text-muted-foreground">
            <strong className="text-ink">Krok {activeStep}:</strong> Najwyższy wolny iloraz należy do{" "}
            <strong className="text-ink">{latestCell.committeeName}</strong> (
            {latestCell.votes.toLocaleString("pl-PL")} ÷ {latestCell.divisor} ={" "}
            <strong className="font-mono text-primary">
              {latestCell.quotient.toLocaleString("pl-PL", { maximumFractionDigits: 2 })}
            </strong>
            ).
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Kliknij <strong>Następny mandat</strong> lub wybrany numer powyżej, aby zobaczyć kolejność przydziału.
          </p>
        )}
      </div>

      {/* Tabela ilorazów D'Hondta */}
      <div className="overflow-x-auto rounded-xl border border-border bg-background/70">
        <table className="w-full text-left text-xs md:text-sm">
          <thead className="border-b border-border bg-muted/60 text-muted-foreground font-semibold">
            <tr>
              <th className="p-3">Dzielnik</th>
              {committees.map((c) => (
                <th key={c.id} className="p-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <span>{c.name}</span>
                  </div>
                  <span className="block font-mono text-[11px] font-normal text-muted-foreground">
                    {c.votes.toLocaleString("pl-PL")} głosów
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: maxDivisorToShow }, (_, i) => i + 1).map((divisor) => (
              <tr key={divisor} className="hover:bg-muted/20">
                <td className="p-3 font-mono font-bold text-muted-foreground">÷ {divisor}</td>
                {committees.map((c) => {
                  const cell = ranked.find(
                    (item) => item.committeeId === c.id && item.divisor === divisor,
                  );
                  const isAwarded = awardedKeys.has(`${c.id}:${divisor}`);
                  const isLatest =
                    latestCell?.committeeId === c.id && latestCell?.divisor === divisor;
                  const formatted = cell
                    ? cell.quotient.toLocaleString("pl-PL", { maximumFractionDigits: 1 })
                    : "0";
                  return (
                    <td
                      key={c.id}
                      className={`p-3 font-mono transition-colors ${
                        isLatest
                          ? "bg-primary/15 font-bold text-ink"
                          : isAwarded
                            ? "bg-primary/5 font-semibold text-ink"
                            : "text-muted-foreground"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{formatted}</span>
                        {isAwarded && cell ? (
                          <span
                            className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: c.color }}
                          >
                            {cell.rank}. mandat
                          </span>
                        ) : null}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Linia odcięcia + porównanie z Sainte-Laguë */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-background/50 p-3.5 text-xs space-y-1">
          <p className="font-semibold text-ink flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Próg ostatniego mandatu w okręgu
          </p>
          {cutoffCell ? (
            <p className="text-muted-foreground leading-relaxed">
              Ostatni ({mandates}.) mandat wszedł z ilorazem{" "}
              <strong className="font-mono text-ink">
                {cutoffCell.quotient.toLocaleString("pl-PL", { maximumFractionDigits: 1 })}
              </strong>{" "}
              ({cutoffCell.committeeName}).{" "}
              {runnerUpCell ? (
                <>
                  Pierwszy pod kreską:{" "}
                  <strong className="font-mono text-ink">
                    {runnerUpCell.quotient.toLocaleString("pl-PL", { maximumFractionDigits: 1 })}
                  </strong>{" "}
                  ({runnerUpCell.committeeName}).
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-border bg-background/50 p-3.5 text-xs space-y-1.5">
          <p className="font-semibold text-ink">
            Ten sam okręg: D'Hondt vs zmodyfikowane Sainte-Laguë
          </p>
          <div className="space-y-1">
            {committees.map((c) => {
              const dSeats = seats[c.id] ?? 0;
              const slSeats = sainteLague.seats[c.id] ?? 0;
              const diff = dSeats - slSeats;
              return (
                <div key={c.id} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    {c.name}
                  </span>
                  <span className="font-mono text-ink">
                    D'Hondt: <strong>{dSeats}</strong> · S-L: <strong>{slSeats}</strong>
                    {diff !== 0 ? (
                      <span
                        className={`ml-1.5 font-semibold ${
                          diff > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        ({diff > 0 ? `+${diff}` : diff})
                      </span>
                    ) : null}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
