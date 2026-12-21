import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, ExternalLink, Search } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { track } from "@/lib/analytics";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { OwnWorkNotice } from "@/components/OwnWorkNotice";
import { PollAverageWorkbench } from "@/components/PollAverageWorkbench";
import { PollMetaNotes } from "@/components/PollMetaNotes";
import { useDarkTheme } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  activeSilence,
  buildPollTrendSeries,
  chartPartyColor,
  formatPolishDate,
  pollPartyMeta,
  pollsVisibleAt,
  usePollsState,
  type Poll,
} from "@/lib/poll-average";
import { useLanguage } from "@/lib/i18n";
import { playSfx } from "@/lib/sfx";

const label = (id: string) => pollPartyMeta(id).short;
const color = (id: string, dark = false) => chartPartyColor(id, dark);
const pct = (value: number) => `${value.toFixed(1)}%`;
const MAIN_CHART_PARTIES = ["ko", "pis", "konf", "kkp", "nl", "rp", "td"];

function fieldwork(poll: Poll) {
  return [poll.fieldworkFrom, poll.fieldworkTo].filter(Boolean).map(formatPolishDate).join(" / ");
}

function isCbos(poll: Poll) {
  return (poll.institute ?? "").includes("CBOS") || (poll.sourceUrl ?? "").includes("cbos.pl");
}

function sourceLabel(poll: Poll, en: boolean) {
  if (isCbos(poll)) return "cbos.pl";
  if ((poll.sourceUrl ?? "").includes("stan360.pl")) return "stan360.pl";
  if ((poll.institute ?? "").includes("Research Partner")) return "x.com/sieniutycz";
  if ((poll.sourceUrl ?? "").includes("puls.opinia24.pl")) return "puls.opinia24.pl";
  return en ? "Source publication" : "Publikacja źródłowa";
}

function methodText(poll: Poll) {
  return poll.methodDetail || poll.method || "";
}

export function PollSourcesPanel({
  onApplyAverage,
}: {
  onApplyAverage?: (results: Record<string, number>, label: string) => void;
} = {}) {
  const lang = useLanguage();
  const en = lang === "en";
  const dark = useDarkTheme();
  const { polls: activePolls, lastPollsUpdate } = usePollsState();
  const [search, setSearch] = useState("");
  const moment = useMemo(() => new Date(), []);
  const polls = useMemo(
    () =>
      pollsVisibleAt(moment, activePolls)
        .filter((poll) => poll.results && Object.keys(poll.results).length > 0)
        .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")),
    [activePolls, moment],
  );
  const available = useMemo(
    () =>
      [...new Set(polls.flatMap((poll) => Object.keys(poll.results ?? {})))].filter(
        (id) => id !== "inne",
      ),
    [polls],
  );
  const [selected, setSelected] = useState<string[]>(() =>
    MAIN_CHART_PARTIES.filter((id) => available.includes(id)),
  );
  const [expanded, setExpanded] = useState<string | null>(null);
  const silence = activeSilence(moment);
  const filtered = polls.filter((poll) =>
    `${poll.institute ?? ""} ${poll.commissioner ?? ""} ${poll.publicationTitle ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const series = useMemo(
    () => [...polls].sort((a, b) => (a.publishedAt ?? "").localeCompare(b.publishedAt ?? "")),
    [polls],
  );
  const seriesNewestFirst = useMemo(() => [...series].reverse(), [series]);
  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  const chartData = useMemo(
    () => buildPollTrendSeries(series, available, { windowDays: 28, mode: "normalized", now: moment }),
    [series, available, moment],
  );

  return (
    <div className="space-y-3">
      <CollapsibleSection
        title={en ? "Opinion polls" : "Sondaże"}
        defaultOpen={false}
        onOpenChange={(open) => {
          if (open) {
            track({ event: "poll_section_view" });
            if (silence) playSfx("silence.show");
          }
        }}
      >
        <section
          className="border-x border-b border-border bg-surface/80 px-4 py-5 backdrop-blur-sm md:px-6"
          aria-labelledby="polls-heading"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">SejmSim</p>
              <h2 id="polls-heading" className="mt-1 font-display text-xl font-bold text-ink">
                {en ? "Polling overview" : "Przegląd sondaży"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                {en
                  ? "Weighted average of published polls. An analytical starting point, not an election forecast."
                  : "Ważona średnia opublikowanych badań. Punkt wyjścia do analiz, nie prognoza wyborów."}
              </p>
            </div>
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                {en ? "Last polling update" : "Ostatnia aktualizacja sondaży"}
                <time dateTime={lastPollsUpdate} className="mt-1 block font-semibold text-ink">
                  {en
                    ? new Date(`${lastPollsUpdate}T12:00:00Z`).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : formatPolishDate(lastPollsUpdate)}
                </time>
              </div>
            </div>
          </div>
          {silence && (
            <p className="mt-4 border-l-2 border-primary bg-primary/10 p-3 text-sm">
              {en
                ? "Polling updates are paused during the election silence period."
                : "Trwa cisza wyborcza. Aktualizacje sondaży są wstrzymane."}
            </p>
          )}
          <Tabs
            defaultValue="average"
            className="mt-6"
            onValueChange={(val) => track({ event: "poll_tab_change", meta: val })}
          >
            <TabsList className="h-auto max-w-full flex-wrap">
              <TabsTrigger value="average">{en ? "Average" : "Średnia"}</TabsTrigger>
              <TabsTrigger value="trend">{en ? "Trends" : "Trendy"}</TabsTrigger>
              <TabsTrigger value="sources">
                {en ? "Polls & sources" : "Badania i źródła"} ({polls.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="average" className="mt-5">
              <OwnWorkNotice className="mb-4" />
              <PollAverageWorkbench polls={polls} now={moment} en={en} onApply={onApplyAverage} />
              <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                {en
                  ? "± is an approximate 95% statistical margin, assuming independent simple random samples. It does not cover weighting or undecided voters. A missing sample size means no margin is shown."
                  : "± to przybliżony błąd statystyczny 95% dla niezależnych prób losowych. Nie uwzględnia ważenia ani niezdecydowanych. Bez liczebności próby nie pokazujemy przedziału."}
              </p>
            </TabsContent>
            <TabsContent value="trend" className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {available.map((id) => (
                    <Button
                      key={id}
                      size="sm"
                      variant={selected.includes(id) ? "secondary" : "outline"}
                      aria-pressed={selected.includes(id)}
                      onClick={() => toggle(id)}
                      className="h-7 gap-1.5 px-2.5 text-xs"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: color(id, dark) }}
                      />
                      {label(id)}
                    </Button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-[11px]"
                    onClick={() =>
                      setSelected(MAIN_CHART_PARTIES.filter((id) => available.includes(id)))
                    }
                  >
                    {en ? "Main" : "Główne"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 text-[11px]"
                    onClick={() => setSelected([])}
                  >
                    {en ? "Clear" : "Odznacz"}
                  </Button>
                </div>
              </div>
              {selected.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  {en ? "Select a party" : "Wybierz partię"}
                </p>
              ) : (
                <figure className="mt-4">
                  <div className="h-[320px] w-full sm:h-[360px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData}
                        margin={{ top: 10, right: 16, left: -16, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.22} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 11 }}
                          minTickGap={36}
                          tickFormatter={(v) => String(v).slice(0, 7)}
                        />
                        <YAxis domain={[0, 44]} unit="%" tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--surface)",
                            borderColor: "var(--border)",
                            borderRadius: "10px",
                            fontSize: "12px",
                          }}
                          labelFormatter={(d, payload) => {
                            const item = payload?.[0]?.payload as
                              | { institute?: string; sampleSize?: number | null }
                              | undefined;
                            return `${formatPolishDate(String(d))}${item?.institute ? ` · ${item.institute}` : ""}${item?.sampleSize ? ` (N=${item.sampleSize})` : ""}`;
                          }}
                          formatter={(value: unknown, name: string) => {
                            if (Array.isArray(value) && value.length === 2) {
                              return [`${Number(value[0]).toFixed(1)}–${Number(value[1]).toFixed(1)}%`, name];
                            }
                            if (typeof value === "number") return [`${value.toFixed(1)}%`, name];
                            return ["—", name];
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        {selected.map((id) => (
                          <Area
                            key={`range_${id}`}
                            type="monotone"
                            dataKey={`range_${id}`}
                            name={`${label(id)} (zakres)`}
                            fill={color(id, dark)}
                            fillOpacity={0.13}
                            stroke="none"
                            connectNulls={false}
                            isAnimationActive={false}
                            legendType="none"
                          />
                        ))}
                        {selected.map((id) => (
                          <Line
                            key={`dots_${id}`}
                            type="linear"
                            dataKey={id}
                            name={`${label(id)} (badanie)`}
                            stroke="none"
                            strokeWidth={0}
                            dot={{
                              r: 2.1,
                              fill: color(id, dark),
                              fillOpacity: 0.45,
                              strokeWidth: 0,
                            }}
                            activeDot={{ r: 4.5, fill: color(id, dark), strokeWidth: 0 }}
                            connectNulls={false}
                            isAnimationActive={false}
                            legendType="none"
                          />
                        ))}
                        {selected.map((id) => (
                          <Line
                            key={`avg_${id}`}
                            type="monotone"
                            dataKey={`avg_${id}`}
                            name={label(id)}
                            stroke={color(id, dark)}
                            strokeWidth={2.2}
                            dot={false}
                            activeDot={{ r: 4.5 }}
                            connectNulls={false}
                            isAnimationActive={false}
                          />
                        ))}
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  <figcaption className="mt-1 text-xs text-muted-foreground">
                    {en
                      ? "Dots show individual polls (normalised to 100%), the line is the 28-day weighted trend average, and the shaded band shows the min–max poll range in that window. Discontinued committees (e.g. TD) end at their last poll."
                      : "Kropki to pojedyncze badania (przeliczone do 100%), linia to 28-dniowa ważona linia trendu, a półprzezroczysty pas pokazuje rozpiętość od najsłabszego do najsilniejszego sondażu w oknie. Historyczne koalicje (np. TD) kończą się na ostatnim badaniu."}
                  </figcaption>
                  <OwnWorkNotice className="mt-3" />
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border">
                          <th scope="col" className="py-2">
                            {en ? "Poll / date" : "Badanie / data"}
                          </th>
                          {selected.map((id) => (
                            <th scope="col" key={id} className="px-2">
                              {label(id)}
                            </th>
                          ))}
                          <th scope="col" className="px-2">
                            {en ? "Source" : "Źródło"}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {seriesNewestFirst.map((poll) => (
                          <tr key={poll.id} className="border-b border-border/60">
                            <th scope="row" className="py-2 font-normal">
                              {poll.institute}{" "}
                              <span className="text-muted-foreground">
                                {formatPolishDate(poll.publishedAt)}
                              </span>
                            </th>
                            {selected.map((id) => (
                              <td key={id} className="num px-2">
                                {poll.results?.[id] != null ? pct(poll.results[id]) : "-"}
                              </td>
                            ))}
                            <td className="px-2">
                              {poll.sourceUrl ? (
                                <a
                                  href={poll.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={() =>
                                    track({
                                      event: "poll_source_click",
                                      meta: poll.institute ?? "nieznany",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 whitespace-nowrap text-primary hover:underline"
                                  aria-label={`${en ? "Source" : "Źródło"}: ${poll.institute}, ${formatPolishDate(poll.publishedAt)}`}
                                >
                                  {en ? "Publication" : "Publikacja"}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                "-"
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </figure>
              )}
            </TabsContent>
            <TabsContent value="sources" className="mt-5">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pl-9"
                  aria-label={en ? "Find a poll" : "Szukaj badania"}
                  placeholder={en ? "Institute or commissioner" : "Ośrodek lub zleceniodawca"}
                />
              </div>
              <div className="mt-4 divide-y divide-border">
                {filtered.map((poll) => (
                  <article key={poll.id} className="py-3">
                    <Button
                      variant="ghost"
                      className="h-auto w-full justify-between gap-3 whitespace-normal px-0 text-left"
                      onClick={() => setExpanded(expanded === poll.id ? null : poll.id)}
                      aria-expanded={expanded === poll.id}
                    >
                      <span>
                        <span className="block font-semibold text-ink">
                          {poll.institute ?? (en ? "Unknown institute" : "Ośrodek niepodany")}
                        </span>
                        <span className="mt-1 block text-xs font-normal text-muted-foreground">
                          {poll.publicationTitle ? `${poll.publicationTitle} / ` : ""}
                          {formatPolishDate(poll.publishedAt)} / n = {poll.sampleSize ?? "n/a"}
                          {poll.commissioner && !poll.institute?.includes(poll.commissioner)
                            ? ` / ${poll.commissioner}`
                            : ""}
                        </span>
                      </span>
                      <span className="text-xs text-primary">
                        {expanded === poll.id ? (en ? "Hide" : "Zwiń") : en ? "Results" : "Wyniki"}
                      </span>
                    </Button>
                    <div className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground">
                      <p>
                        {en ? "Fieldwork" : "Termin badania"}: {fieldwork(poll) || "n/a"}
                      </p>
                      <p>
                        {en ? "Sample size" : "Wielkość próby"}: N = {poll.sampleSize ?? "n/a"}
                      </p>
                      <p>
                        {en ? "Method" : "Metoda"}:{" "}
                        {methodText(poll) ||
                          (en ? "not stated in the source" : "niepodana w źródle")}
                      </p>
                      {poll.sourceUrl && (
                        <a
                          href={poll.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() =>
                            track({
                              event: "poll_source_click",
                              meta: poll.institute ?? "nieznany",
                            })
                          }
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          {sourceLabel(poll, en)}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {isCbos(poll) && (
                        <p className="text-ink">
                          {en
                            ? "Results used and processed by sejmsim.pl"
                            : "Wyniki wykorzystane i przetworzone przez sejmsim.pl"}
                        </p>
                      )}
                      <PollMetaNotes poll={poll} en={en} />
                    </div>
                    {expanded === poll.id && (
                      <div className="pt-3">
                        <div className="mt-2 flex flex-wrap gap-3">
                          {Object.entries(poll.results ?? {})
                            .sort((a, b) => b[1] - a[1])
                            .map(([id, value]) => (
                              <span key={id} className="inline-flex items-center gap-1.5 text-xs">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ background: color(id, dark) }}
                                />
                                {label(id)} <strong className="num">{pct(value)}</strong>
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
                {filtered.length === 0 && (
                  <p className="py-6 text-sm text-muted-foreground">
                    {en ? "No matching polls" : "Brak pasujących badań"}
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border pt-3">
            <Button asChild variant="link" className="h-auto px-0 text-xs">
              <Link to="/sondaze">
                {en
                  ? "Full polling archive & charts"
                  : "Pełne archiwum, wykresy i historia sondaży"}
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
            <Button asChild variant="link" className="h-auto px-0 text-xs text-muted-foreground">
              <Link to="/zrodla">
                {en ? "Sources and methodology" : "Źródła i metodologia"}
                <ExternalLink className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </section>
      </CollapsibleSection>
    </div>
  );
}
