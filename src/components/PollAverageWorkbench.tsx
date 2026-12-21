import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useDarkTheme } from "@/components/ThemeToggle";
import { PARTIES } from "@/data/parties";
import {
  chartPartyColor,
  computePollAverage,
  computePollAverageTrend,
  electoralThreshold,
  formatPolishDate,
  pollPartyMeta,
  type Poll,
  type PollNormalizationMode,
} from "@/lib/poll-average";

const TRACKED = [...PARTIES.filter((party) => party.id !== "inne").map((party) => party.id), "td"];

function shortInstitute(inst: string | null): string {
  if (!inst) return "Nieznany";
  if (inst.includes("CBOS")) return "CBOS";
  if (inst.includes("Pollster")) return "Pollster";
  if (inst.includes("United Surveys")) return "United Surveys";
  if (inst.includes("IBRiS")) return "IBRiS";
  if (inst.includes("OGB")) return "OGB";
  if (inst.includes("Opinia24")) return "Opinia24";
  if (inst.includes("Ipsos")) return "Ipsos";
  if (inst.includes("Research Partner")) return "Research Partner";
  return inst;
}

export function PollAverageWorkbench({
  polls,
  now,
  en,
  onApply,
  mode: propsMode,
  onModeChange,
}: {
  polls: Poll[];
  now: Date;
  en: boolean;
  onApply?: ((results: Record<string, number>, label: string) => void) | undefined;
  mode?: PollNormalizationMode;
  onModeChange?: (mode: PollNormalizationMode) => void;
}) {
  const dark = useDarkTheme();
  const complete = useMemo(
    () =>
      [...polls]
        .filter((poll) => poll.publishedAt && poll.results && Object.keys(poll.results).length > 0)
        .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")),
    [polls],
  );
  const institutes = useMemo(
    () => [...new Set(complete.map((poll) => shortInstitute(poll.institute)))],
    [complete],
  );
  const [internalMode, setInternalMode] = useState<PollNormalizationMode>("normalized");
  const mode = propsMode ?? internalMode;
  const setMode = (next: PollNormalizationMode) => {
    setInternalMode(next);
    onModeChange?.(next);
  };
  const [custom, setCustom] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [instituteFilter, setInstituteFilter] = useState<string[]>([]);
  const [chartParties, setChartParties] = useState<string[]>(["ko", "pis", "konf", "kkp", "nl"]);

  const defaultAverage = useMemo(
    () => computePollAverage(now, complete, undefined, { mode }),
    [now, complete, mode],
  );

  const visibleForPick = useMemo(
    () =>
      complete.filter(
        (poll) =>
          instituteFilter.length === 0 || instituteFilter.includes(shortInstitute(poll.institute)),
      ),
    [complete, instituteFilter],
  );

  const activeIds = custom ? selectedIds : (defaultAverage?.polls.map((poll) => poll.id) ?? []);

  const average = useMemo(() => {
    if (!custom) return defaultAverage;
    return computePollAverage(now, complete, undefined, { mode, pollIds: selectedIds });
  }, [custom, defaultAverage, now, complete, mode, selectedIds]);

  const trend = useMemo(
    () =>
      computePollAverageTrend(
        now,
        complete,
        undefined,
        custom ? { mode, pollIds: selectedIds } : { mode },
      ),
    [now, complete, custom, mode, selectedIds],
  );

  const chartData = useMemo(
    () =>
      trend.map((point) => {
        const row: Record<string, string | number | null> = {
          date: point.date,
          pollCount: point.pollCount,
        };
        for (const id of TRACKED) row[id] = point.results[id] ?? null;
        return row;
      }),
    [trend],
  );

  const startCustom = (ids: string[]) => {
    setCustom(true);
    setSelectedIds(ids);
  };

  const togglePoll = (id: string) => {
    const base = custom ? selectedIds : activeIds;
    const next = base.includes(id) ? base.filter((item) => item !== id) : [...base, id];
    startCustom(next);
  };

  const entries = Object.entries(average?.results ?? {})
    .filter(([id]) => id !== "inne")
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-surface/70 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">
            {en ? "Average basis" : "Podstawa średniej"}
          </span>
          <Button
            type="button"
            size="sm"
            variant={mode === "normalized" ? "default" : "outline"}
            className="h-8 text-xs"
            onClick={() => setMode("normalized")}
          >
            {en
              ? "Scaled to 100% (without undecided)"
              : "Przeliczone na 100% (bez niezdecydowanych)"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "raw" ? "default" : "outline"}
            className="h-8 text-xs"
            onClick={() => setMode("raw")}
          >
            {en ? "Raw results (with undecided)" : "Surowe wyniki (z niezdecydowanymi)"}
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {en
            ? "By default each poll’s decided party shares are scaled proportionally to 100%, so raw polls and already normalised polls enter the average on the same basis. The original undecided share and declared turnout stay visible on each poll. Raw mode keeps the published percentages."
            : "Domyślnie udziały partii wśród zdecydowanych wyborców w każdym sondażu przeliczamy proporcjonalnie do 100%, żeby badania surowe i już znormalizowane trafiały do średniej na tej samej podstawie. Przy każdym badaniu nadal pokazujemy oryginalny odsetek niezdecydowanych i deklarowaną frekwencję. Tryb surowy zostawia opublikowane procenty."}
        </p>
      </div>

      <div className="rounded-xl border border-border/80 bg-surface/70 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-ink">
            {en ? "Poll selection" : "Dobór sondaży"}
            <span className="ml-2 font-normal text-muted-foreground">
              {custom
                ? en
                  ? `${selectedIds.length} selected`
                  : `wybrane: ${selectedIds.length}`
                : en
                  ? "automatic SejmSim set"
                  : "automatyczny zestaw SejmSim"}
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => startCustom(visibleForPick.map((poll) => poll.id))}
            >
              {en ? "Select all" : "Zaznacz wszystkie"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => {
                setInstituteFilter([]);
                startCustom([]);
              }}
            >
              {en ? "Deselect all" : "Odznacz wszystkie"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => {
                setCustom(false);
                setSelectedIds([]);
                setInstituteFilter([]);
              }}
            >
              {en ? "Reset" : "Reset"}
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {institutes.map((inst) => {
            const active = instituteFilter.includes(inst);
            return (
              <Button
                key={inst}
                type="button"
                size="sm"
                variant={active ? "secondary" : "outline"}
                className="h-7 text-[11px]"
                onClick={() => {
                  const next = active
                    ? instituteFilter.filter((item) => item !== inst)
                    : [...instituteFilter, inst];
                  setInstituteFilter(next);
                  if (next.length === 0) {
                    startCustom([]);
                  } else {
                    const ids = complete
                      .filter((poll) => next.includes(shortInstitute(poll.institute)))
                      .map((poll) => poll.id);
                    startCustom(ids);
                  }
                }}
              >
                {inst}
              </Button>
            );
          })}
          {instituteFilter.length > 0 ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 text-[11px] text-muted-foreground"
              onClick={() => {
                setInstituteFilter([]);
                startCustom([]);
              }}
            >
              {en ? "Clear institutes" : "Odznacz ośrodki"}
            </Button>
          ) : null}
        </div>
        <div className="max-h-48 overflow-y-auto rounded-lg border border-border/70 bg-background/50 p-2">
          <ul className="space-y-1">
            {visibleForPick.map((poll) => {
              const checked = activeIds.includes(poll.id);
              return (
                <li key={poll.id}>
                  <label className="flex cursor-pointer items-start gap-2 rounded-md px-1.5 py-1 text-xs hover:bg-muted/50">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => togglePoll(poll.id)}
                      aria-label={`${poll.institute ?? poll.id}, ${formatPolishDate(poll.publishedAt)}`}
                      className="mt-0.5"
                    />
                    <span className="min-w-0">
                      <span className="font-medium text-ink">{shortInstitute(poll.institute)}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {formatPolishDate(poll.publishedAt)}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {average ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              {en ? "Polls in this average" : "Badania w tej średniej"}:{" "}
              <strong className="text-ink">{average.polls.length}</strong>
              {" · "}
              {en ? "reference date" : "data średniej"}:{" "}
              <strong className="text-ink">{formatPolishDate(average.asOfDate)}</strong>
            </span>
            {onApply ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() =>
                  onApply(
                    average.results,
                    custom
                      ? en
                        ? "Custom poll selection average"
                        : "Średnia z wybranego zestawu sondaży"
                      : en
                        ? "SejmSim polling average"
                        : "Średnia sondaży SejmSim",
                  )
                }
              >
                {en ? "Apply this average to the simulator" : "Zastosuj tę średnią w symulatorze"}
              </Button>
            ) : null}
          </div>
          <div className="grid gap-x-8 md:grid-cols-2">
            {entries.map(([id, value]) => {
              const threshold = electoralThreshold(id);
              const margin = average.margins[id];
              return (
                <div key={id} className="border-b border-border/70 py-2.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: pollPartyMeta(id).color }}
                      />
                      {pollPartyMeta(id).short}
                    </span>
                    <span className="num font-bold text-ink">
                      {value.toFixed(1)}%
                      {margin != null ? (
                        <span className="ml-1 text-xs font-normal text-muted-foreground">
                          ±{margin.toFixed(1)}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, value)}%`,
                        background: pollPartyMeta(id).color,
                      }}
                    />
                  </div>
                  {threshold != null && value < threshold ? (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {en ? "Below electoral threshold" : "Poniżej progu wyborczego"} {threshold}%
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {en ? "No polls match the current selection." : "Brak sondaży w bieżącym doborze."}
        </p>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-ink">
            {en ? "Polling average over time" : "Średnia sondażowa w czasie"}
          </h3>
          <div className="flex flex-wrap gap-1">
            {TRACKED.map((id) => {
              const active = chartParties.includes(id);
              return (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={active ? "secondary" : "outline"}
                  className="h-7 gap-1 px-2 text-[11px]"
                  onClick={() =>
                    setChartParties((cur) =>
                      cur.includes(id) ? cur.filter((item) => item !== id) : [...cur, id],
                    )
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: chartPartyColor(id, dark) }}
                  />
                  {pollPartyMeta(id).short}
                </Button>
              );
            })}
          </div>
        </div>
        <div className="h-[280px] w-full sm:h-[320px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={24} />
                <YAxis domain={[0, 45]} unit="%" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                  labelFormatter={(label, payload) => {
                    const item = payload?.[0]?.payload as { pollCount?: number } | undefined;
                    const count = item?.pollCount;
                    return `${formatPolishDate(String(label))}${
                      count != null ? ` · ${count} ${en ? "polls" : "badań"}` : ""
                    }`;
                  }}
                  formatter={(value: unknown, name: string) => [
                    typeof value === "number" ? `${value.toFixed(1)}%` : "—",
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {chartParties.map((id) => (
                  <Line
                    key={id}
                    type="monotone"
                    dataKey={id}
                    name={pollPartyMeta(id).short}
                    stroke={chartPartyColor(id, dark)}
                    strokeWidth={1.85}
                    dot={false}
                    activeDot={{ r: 4 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {en
                ? "Not enough dated polls for a trend."
                : "Za mało badań z datą, żeby narysować trend."}
            </p>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">
          {en
            ? "Each point is the SejmSim average as of that publication date, using the active basis and poll selection."
            : "Każdy punkt to średnia SejmSim na daną datę publikacji, przy aktywnej podstawie i doborze sondaży."}
        </p>
      </div>
    </div>
  );
}
