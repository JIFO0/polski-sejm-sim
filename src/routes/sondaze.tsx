import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Filter,
  Info,
  Layers,
  Play,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Table as TableIcon,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { FloatingNav } from "@/components/FloatingNav";
import { Hemicycle } from "@/components/Hemicycle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { OwnWorkNotice } from "@/components/OwnWorkNotice";
import { PollAverageWorkbench } from "@/components/PollAverageWorkbench";
import { PollMetaNotes } from "@/components/PollMetaNotes";
import { ParticleField } from "@/components/ParticleField";
import { PartyLogo } from "@/components/PartyLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeToggle, useDarkTheme } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { PARTIES, PARTY_MAP } from "@/data/parties";
import { track } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import {
  KNOWN_RESULT_KEYS,
  activeSilence,
  chartPartyColor,
  computePollAverage,
  computePollAverageForPeriod,
  electoralThreshold,
  formatPolishDate,
  lastTrackedDateForParty,
  parseDay,
  pollPartyMeta,
  pollsVisibleAt,
  proportionMargin,
  resultsForAverage,
  undecidedDisplay,
  usePollsState,
  type Poll,
  type PollNormalizationMode,
} from "@/lib/poll-average";
import { pollsToCsv } from "@/lib/poll-import";
import {
  MAJORITY,
  encodeScenarioToHash,
  scenarioFromNationalShares,
  simulate,
} from "@/lib/simulation";

const TITLE = "Sondaże wyborcze w Polsce – archiwum, wykresy i średnia | SejmSim 2027";
const DESCRIPTION =
  "Pełne dane każdego sondażu poparcia partii, wykresy zmian w czasie, efekt ośrodka, symulacje mandatów D'Hondta oraz suwak okresu Start–End do przeliczania średniej SejmSim.";

export const Route = createFileRoute("/sondaze")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://sejmsim.pl/sondaze" }],
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sejmsim.pl/sondaze" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: PollsArchivePage,
});

const MS_DAY = 86_400_000;
const TRACKED_PARTIES = [...PARTIES.filter((p) => p.id !== "inne").map((p) => p.id), "td"];
const COALITION_15X = ["ko", "nl", "psl", "pl2050", "razem"];
const COALITION_15X_POLLS = ["ko", "nl", "psl", "pl2050", "razem", "td"];
const RIGHT_BLOC = ["pis", "konf", "kkp", "rp"];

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

function diffDays(fromIso: string | null, toIso: string | null): number | null {
  const a = parseDay(fromIso);
  const b = parseDay(toIso);
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / MS_DAY);
}

function buildCalendarRange(minDay: string, maxDay: string): string[] {
  const start = parseDay(minDay);
  const end = parseDay(maxDay);
  if (!start || !end || start.getTime() > end.getTime()) return [minDay];
  const days: string[] = [];
  for (let t = start.getTime(); t <= end.getTime(); t += MS_DAY) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }
  return days;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function openInSimulator(name: string, shares: Record<string, number>, description: string) {
  const scenario = scenarioFromNationalShares(name, shares, description);
  const hash = encodeScenarioToHash(scenario);
  window.location.href = `/#scenario=${hash}`;
}

function PollsArchivePage() {
  const lang = useLanguage();
  const en = lang === "en";
  const dark = useDarkTheme();
  const { polls: activePolls, lastPollsUpdate } = usePollsState();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    track({ event: "sources_view", meta: "/sondaze" });
  }, []);

  const now = useMemo(() => new Date(), []);
  const silence = activeSilence(now);

  const visiblePolls = useMemo(
    () =>
      pollsVisibleAt(now, activePolls)
        .filter((p) => p.publishedAt && p.results && Object.keys(p.results).length > 0)
        .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")),
    [activePolls, now],
  );

  const chronologicalPolls = useMemo(
    () =>
      [...visiblePolls].sort((a, b) => (a.publishedAt ?? "").localeCompare(b.publishedAt ?? "")),
    [visiblePolls],
  );

  const minPublishedDay = chronologicalPolls[0]?.publishedAt ?? lastPollsUpdate;
  const maxPublishedDay =
    chronologicalPolls[chronologicalPolls.length - 1]?.publishedAt ?? lastPollsUpdate;

  const calendarDays = useMemo(
    () =>
      buildCalendarRange(
        minPublishedDay,
        maxPublishedDay >= lastPollsUpdate ? maxPublishedDay : lastPollsUpdate,
      ),
    [minPublishedDay, maxPublishedDay, lastPollsUpdate],
  );

  const [rangeIndices, setRangeIndices] = useState<[number, number]>(() => [
    0,
    Math.max(0, calendarDays.length - 1),
  ]);

  useEffect(() => {
    setRangeIndices([0, Math.max(0, calendarDays.length - 1)]);
  }, [calendarDays.length]);

  const startDay = calendarDays[rangeIndices[0]] ?? minPublishedDay;
  const endDay = calendarDays[rangeIndices[1]] ?? maxPublishedDay;

  const [weightedMode, setWeightedMode] = useState(true);
  const [normalizationMode, setNormalizationMode] = useState<PollNormalizationMode>("normalized");
  const allInstituteNames = useMemo(
    () => [...new Set(visiblePolls.map((p) => shortInstitute(p.institute)))],
    [visiblePolls],
  );
  const [selectedInstitutes, setSelectedInstitutes] = useState<string[]>([]);
  const [selectedMethods, setSelectedMethods] = useState<string[]>([]);

  const matchingFullInstitutes = useMemo(() => {
    if (selectedInstitutes.length === 0) return undefined;
    return [
      ...new Set(
        visiblePolls
          .filter((p) => selectedInstitutes.includes(shortInstitute(p.institute)))
          .map((p) => p.institute ?? ""),
      ),
    ];
  }, [selectedInstitutes, visiblePolls]);

  const periodAverage = useMemo(
    () =>
      computePollAverageForPeriod(
        {
          fromDay: startDay,
          toDay: endDay,
          weighted: weightedMode,
          ...(matchingFullInstitutes ? { institutes: matchingFullInstitutes } : {}),
          ...(selectedMethods.length > 0 ? { methods: selectedMethods } : {}),
          mode: normalizationMode,
        },
        visiblePolls,
        now,
      ),
    [
      startDay,
      endDay,
      weightedMode,
      matchingFullInstitutes,
      selectedMethods,
      visiblePolls,
      now,
      normalizationMode,
    ],
  );

  const currentBaseline = useMemo(() => computePollAverage(now, visiblePolls), [now, visiblePolls]);

  const periodSim = useMemo(() => {
    if (!periodAverage) return null;
    const scenario = scenarioFromNationalShares("Średnia okresu", periodAverage.results);
    return simulate(scenario);
  }, [periodAverage]);

  // Preset helper
  const applyDaysPreset = (daysBack: number | null) => {
    const endIdx = calendarDays.length - 1;
    if (daysBack === null) {
      setRangeIndices([0, endIdx]);
      return;
    }
    const endDt = parseDay(calendarDays[endIdx] ?? maxPublishedDay);
    if (!endDt) return;
    const targetStartIso = new Date(endDt.getTime() - daysBack * MS_DAY).toISOString().slice(0, 10);
    const idx = calendarDays.findIndex((d) => d >= targetStartIso);
    setRangeIndices([idx >= 0 ? idx : 0, endIdx]);
  };

  const applyYearPreset = (year: number) => {
    const startIso = `${year}-01-01`;
    const endIso = `${year}-12-31`;
    const sIdx = calendarDays.findIndex((d) => d >= startIso);
    let eIdx = -1;
    for (let i = calendarDays.length - 1; i >= 0; i--) {
      if (calendarDays[i]! <= endIso) {
        eIdx = i;
        break;
      }
    }
    if (sIdx >= 0 && eIdx >= sIdx) setRangeIndices([sIdx, eIdx]);
  };

  // Wykresy i filtry partii
  const [chartMode, setChartMode] = useState<"parties" | "blocs" | "house">("parties");
  const [chartParties, setChartParties] = useState<string[]>([
    "ko",
    "pis",
    "konf",
    "kkp",
    "nl",
    "rp",
    "psl",
    "td",
  ]);
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [houseParty, setHouseParty] = useState("ko");

  const toggleChartParty = (id: string) => {
    setChartParties((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const chartSeries = useMemo(() => {
    const filteredChrono = chronologicalPolls.filter((p) => {
      if (
        selectedInstitutes.length > 0 &&
        !selectedInstitutes.includes(shortInstitute(p.institute))
      ) {
        return false;
      }
      if (selectedMethods.length > 0 && !selectedMethods.includes(p.method ?? "unknown")) {
        return false;
      }
      return true;
    });

    return filteredChrono.map((poll) => {
      const pub = poll.publishedAt!;
      const row: Record<string, string | number | null> = {
        id: poll.id,
        date: pub,
        shortDate: pub.slice(5),
        institute: shortInstitute(poll.institute),
        fullInstitute: poll.institute ?? "",
        sampleSize: poll.sampleSize ?? null,
        method: poll.method ?? "niepodana",
      };
      for (const pid of TRACKED_PARTIES) {
        row[pid] = poll.results?.[pid] ?? null;
      }
      // Suma bloków
      row["bloc15x"] =
        Math.round(
          COALITION_15X_POLLS.reduce((sum, pid) => sum + (poll.results?.[pid] ?? 0), 0) * 10,
        ) / 10;
      row["blocRight"] =
        Math.round(RIGHT_BLOC.reduce((sum, pid) => sum + (poll.results?.[pid] ?? 0), 0) * 10) / 10;
      const totalListed = Object.values(poll.results ?? {}).reduce((a, b) => a + b, 0);
      row["undecidedOrOther"] = Math.max(0, Math.round((100 - totalListed) * 10) / 10);

      // 28-dniowa średnia ważona krocząca + pas min–max (nie przedłuża historycznego TD poza jego ostatnie badanie)
      if (showMovingAvg) {
        const dt = parseDay(pub)!;
        const from28 = new Date(dt.getTime() - 28 * MS_DAY).toISOString().slice(0, 10);
        const inWindow = filteredChrono.filter((p) => {
          const pd = p.publishedAt ?? "";
          return pd >= from28 && pd <= pub;
        });
        const ma = computePollAverageForPeriod(
          { fromDay: from28, toDay: pub, weighted: true, mode: normalizationMode },
          inWindow,
          now,
        );
        const lastTd = lastTrackedDateForParty(filteredChrono, "td");
        for (const pid of TRACKED_PARTIES) {
          if (pid === "td" && lastTd && pub > lastTd) {
            row[`ma_${pid}`] = null;
            row[`range_${pid}`] = null;
            continue;
          }
          const vals: number[] = [];
          for (const wp of inWindow) {
            const v = resultsForAverage(wp, normalizationMode)[pid];
            if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
          }
          if (vals.length > 0) {
            row[`ma_${pid}`] = ma?.results[pid] ?? null;
            (row as Record<string, unknown>)[`range_${pid}`] = [
              Math.round(Math.min(...vals) * 10) / 10,
              Math.round(Math.max(...vals) * 10) / 10,
            ];
          } else {
            row[`ma_${pid}`] = null;
            row[`range_${pid}`] = null;
          }
        }
      }
      return row;
    });
  }, [
    chronologicalPolls,
    selectedInstitutes,
    selectedMethods,
    showMovingAvg,
    now,
    normalizationMode,
  ]);

  // Efekt ośrodka (House effect) w wybranym oknie
  const houseEffectData = useMemo(() => {
    if (!periodAverage) return [];
    const byInst = new Map<string, Poll[]>();
    for (const p of periodAverage.polls) {
      const key = shortInstitute(p.institute);
      const list = byInst.get(key) ?? [];
      list.push(p);
      byInst.set(key, list);
    }
    const baseline = periodAverage.results[houseParty];
    if (baseline == null) return [];
    return [...byInst.entries()]
      .map(([inst, list]) => {
        const vals = list
          .map((p) => resultsForAverage(p, normalizationMode)[houseParty])
          .filter((v): v is number => v != null);
        if (vals.length === 0) return null;
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        const diff = Math.round((mean - baseline) * 100) / 100;
        return {
          institute: inst,
          count: vals.length,
          mean: Math.round(mean * 10) / 10,
          diff,
        };
      })
      .filter(
        (x): x is { institute: string; count: number; mean: number; diff: number } => x !== null,
      )
      .sort((a, b) => b.diff - a.diff);
  }, [periodAverage, houseParty, normalizationMode]);

  // Lista i tabela wszystkich sondaży
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyWindowPolls, setOnlyWindowPolls] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "sample" | "party">("newest");
  const [sortParty, setSortParty] = useState("ko");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const firstTwo = visiblePolls.slice(0, 2).map((p) => p.id);
    return new Set(firstTwo);
  });

  // Poprzedni sondaż tego samego ośrodka (do delty)
  const prevPollBySameInstitute = useMemo(() => {
    const map = new Map<string, Poll>();
    for (let i = 0; i < chronologicalPolls.length; i++) {
      const cur = chronologicalPolls[i]!;
      const curInst = shortInstitute(cur.institute);
      for (let j = i - 1; j >= 0; j--) {
        if (shortInstitute(chronologicalPolls[j]!.institute) === curInst) {
          map.set(cur.id, chronologicalPolls[j]!);
          break;
        }
      }
    }
    return map;
  }, [chronologicalPolls]);

  const filteredListPolls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visiblePolls.filter((p) => {
      if (onlyWindowPolls) {
        const pub = p.publishedAt ?? "";
        if (pub < startDay || pub > endDay) return false;
      }
      if (
        selectedInstitutes.length > 0 &&
        !selectedInstitutes.includes(shortInstitute(p.institute))
      ) {
        return false;
      }
      if (selectedMethods.length > 0 && !selectedMethods.includes(p.method ?? "unknown")) {
        return false;
      }
      if (q) {
        const hay =
          `${p.id} ${p.institute ?? ""} ${p.commissioner ?? ""} ${p.publicationTitle ?? ""} ${p.methodDetail ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "oldest") {
      return [...list].sort((a, b) => (a.publishedAt ?? "").localeCompare(b.publishedAt ?? ""));
    }
    if (sortBy === "sample") {
      return [...list].sort((a, b) => (b.sampleSize ?? 0) - (a.sampleSize ?? 0));
    }
    if (sortBy === "party") {
      return [...list].sort(
        (a, b) => (b.results?.[sortParty] ?? -1) - (a.results?.[sortParty] ?? -1),
      );
    }
    return list;
  }, [
    visiblePolls,
    onlyWindowPolls,
    startDay,
    endDay,
    selectedInstitutes,
    selectedMethods,
    searchQuery,
    sortBy,
    sortParty,
  ]);

  const toggleExpand = (id: string) => {
    setExpandedIds((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const periodCoalition15xSeats = periodSim
    ? COALITION_15X.reduce((s, id) => s + (periodSim.seatsByParty[id] ?? 0), 0)
    : 0;
  const periodRightBlocSeats = periodSim
    ? RIGHT_BLOC.reduce((s, id) => s + (periodSim.seatsByParty[id] ?? 0), 0)
    : 0;

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <ParticleField className="pointer-events-none fixed inset-0 z-0 h-dvh w-screen" />
      <FloatingNav mode="about" />

      <header className="relative z-10 border-b border-border bg-surface/85 backdrop-blur-sm">
        <nav
          className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-3.5"
          aria-label="Nawigacja strony sondaży"
        >
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="h-9 px-2.5 sm:px-3">
              <Link to="/" title={en ? "Back to simulator" : "Wróć do symulatora"}>
                <ArrowLeft className="h-4 w-4 sm:mr-1.5 shrink-0" />
                <span className="hidden sm:inline">
                  {en ? "Back to simulator" : "Wróć do symulatora"}
                </span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-9 px-2.5 text-xs text-muted-foreground"
            >
              <Link to="/zrodla">{en ? "Methodology" : "Źródła i metodologia"}</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-9 px-2.5 text-xs text-muted-foreground"
            >
              <Link to="/senat">{en ? "Senate" : "Senat"}</Link>
            </Button>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <AccessibilityMenu />
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* Nagłówek i informacja o zgodach */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {en
                    ? "Published with polling institutes' permission"
                    : "sejmsim.pl posiada zgodę ośrodków badawczych na publikację tych sondaży"}
                </span>
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {en ? "Opinion Polls Archive & Trends" : "Centrum sondaży wyborczych"}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {en
                  ? "Full primary data of every published poll, historical trend charts, institute house-effect analysis, and a custom Start–End period average calculator with live 460-seat D'Hondt projection."
                  : "Pełne dane z każdego opublikowanego badania, interaktywne wykresy w czasie, analiza efektu ośrodka oraz suwak Start–End do przeliczania średniej SejmSim i podziału 460 mandatów dla dowolnego okresu."}
              </p>
            </div>

            <div className="panel px-4 py-3 text-xs space-y-1 shrink-0">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span>{en ? "Last polling check" : "Ostatnie sprawdzenie sondaży"}</span>
              </div>
              <p className="font-display text-sm font-bold text-ink">
                {formatPolishDate(lastPollsUpdate)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {visiblePolls.length} badań · od {formatPolishDate(minPublishedDay)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-surface/80 p-4 text-xs leading-relaxed text-muted-foreground flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 max-w-3xl">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p>
                <strong className="text-ink">Zgody i prawa do danych:</strong> Serwis{" "}
                <strong className="text-ink">sejmsim.pl</strong> publikuje poniższe zestawienia w
                celach niekomercyjnych na podstawie uzyskanych zgód ośrodków badawczych (m.in. CBOS,
                Instytut Badań Pollster, OGB dla Stan360, Opinia24 oraz Research Partner). Każde
                badanie wskazuje pełną nazwę ośrodka, zleceniodawcę, próbę, metodę oraz link do
                oryginalnej publikacji.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild className="text-xs shrink-0">
              <Link to="/zrodla">
                <Info className="mr-1.5 h-3.5 w-3.5" /> Pełne zasady i zgody
              </Link>
            </Button>
          </div>

          <OwnWorkNotice />

          {silence ? (
            <div className="rounded-lg border-l-4 border-primary bg-primary/10 p-3.5 text-sm text-ink">
              Trwa cisza wyborcza ({silence.label}). Nowe sondaże opublikowane po jej rozpoczęciu są
              wstrzymane do końca głosowania.
            </div>
          ) : null}
        </header>

        {/* Suwak okresu Start - End i przeliczanie średniej + mandatów */}
        <section className="panel p-5 sm:p-6 space-y-6" aria-labelledby="period-calc-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Interaktywny kalkulator okresu</p>
              <h2
                id="period-calc-heading"
                className="font-display text-xl font-bold text-ink flex items-center gap-2 mt-1"
              >
                <CalendarRange className="h-5 w-5 text-primary" /> Przelicz średnią dla wybranego
                okresu (Start – End)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Przesuń oba suwaki lub wybierz daty graniczne, aby zobaczyć ważoną lub prostą
                średnią oraz symulację 460 mandatów dokładnie dla wybranego przedziału czasu.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyDaysPreset(14)}
              >
                14 dni
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyDaysPreset(30)}
              >
                30 dni
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyDaysPreset(60)}
              >
                60 dni
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyYearPreset(2026)}
              >
                2026
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyYearPreset(2025)}
              >
                2025
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyYearPreset(2024)}
              >
                2024
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => applyDaysPreset(null)}
              >
                Cała kadencja
              </Button>
            </div>
          </div>

          {/* Dual-thumb range slider + inputy dat */}
          <div className="rounded-xl border border-border/80 bg-surface/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="period-start-date"
                  className="text-xs font-semibold text-muted-foreground"
                >
                  Start:
                </label>
                <Input
                  id="period-start-date"
                  type="date"
                  min={minPublishedDay}
                  max={endDay}
                  value={startDay}
                  onChange={(e) => {
                    const v = e.target.value;
                    const idx = calendarDays.findIndex((d) => d >= v);
                    if (idx >= 0 && idx <= rangeIndices[1]) setRangeIndices([idx, rangeIndices[1]]);
                  }}
                  className="h-8 w-36 text-xs"
                />
              </div>

              <div className="text-xs text-center">
                <span className="font-semibold text-ink">{formatPolishDate(startDay)}</span>
                <span className="mx-2 text-muted-foreground">—</span>
                <span className="font-semibold text-ink">{formatPolishDate(endDay)}</span>
                <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {periodAverage?.polls.length ?? 0} badań w oknie
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="period-end-date"
                  className="text-xs font-semibold text-muted-foreground"
                >
                  End:
                </label>
                <Input
                  id="period-end-date"
                  type="date"
                  min={startDay}
                  max={calendarDays[calendarDays.length - 1] ?? lastPollsUpdate}
                  value={endDay}
                  onChange={(e) => {
                    const v = e.target.value;
                    let idx = -1;
                    for (let i = calendarDays.length - 1; i >= 0; i--) {
                      if (calendarDays[i]! <= v) {
                        idx = i;
                        break;
                      }
                    }
                    if (idx >= rangeIndices[0]) setRangeIndices([rangeIndices[0], idx]);
                  }}
                  className="h-8 w-36 text-xs"
                />
              </div>
            </div>

            <div className="px-1 py-2">
              <Slider
                min={0}
                max={Math.max(0, calendarDays.length - 1)}
                step={1}
                value={rangeIndices}
                onValueChange={(vals) => {
                  if (vals.length >= 2) {
                    const a = Math.min(vals[0]!, vals[1]!);
                    const b = Math.max(vals[0]!, vals[1]!);
                    setRangeIndices([a, b]);
                  }
                }}
                aria-label="Zakres dat Start i End"
              />
              <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                <span>{formatPolishDate(calendarDays[0] ?? minPublishedDay)}</span>
                <span>
                  {formatPolishDate(calendarDays[Math.floor(calendarDays.length / 2)] ?? startDay)}
                </span>
                <span>
                  {formatPolishDate(calendarDays[calendarDays.length - 1] ?? maxPublishedDay)}
                </span>
              </div>
            </div>

            {/* Filtry metodologii i ośrodków */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground mr-1 flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3" /> Tryb średniej:
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant={weightedMode ? "default" : "outline"}
                  className="h-7 text-xs"
                  onClick={() => setWeightedMode(true)}
                >
                  Ważona (świeżość × próba)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!weightedMode ? "default" : "outline"}
                  className="h-7 text-xs"
                  onClick={() => setWeightedMode(false)}
                >
                  Prosta (równe wagi)
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground mr-1">
                  Podstawa:
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant={normalizationMode === "normalized" ? "default" : "outline"}
                  className="h-7 text-xs"
                  onClick={() => setNormalizationMode("normalized")}
                >
                  Przeliczone na 100% (bez niezdecydowanych)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={normalizationMode === "raw" ? "default" : "outline"}
                  className="h-7 text-xs"
                  onClick={() => setNormalizationMode("raw")}
                >
                  Surowe wyniki (z niezdecydowanymi)
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground mr-1 flex items-center gap-1">
                  <Filter className="h-3 w-3" /> Metoda:
                </span>
                {(["CATI", "CAWI", "mix"] as const).map((m) => {
                  const active = selectedMethods.includes(m);
                  return (
                    <Button
                      key={m}
                      type="button"
                      size="sm"
                      variant={active ? "secondary" : "outline"}
                      className="h-7 text-[11px] px-2.5"
                      onClick={() =>
                        setSelectedMethods((cur) =>
                          cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m],
                        )
                      }
                    >
                      {m}
                    </Button>
                  );
                })}
                {(selectedInstitutes.length > 0 || selectedMethods.length > 0) && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 text-[11px]"
                    onClick={() => {
                      setSelectedInstitutes([]);
                      setSelectedMethods([]);
                    }}
                  >
                    <RotateCcw className="mr-1 h-3 w-3" /> Reset filtrów
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-muted-foreground mr-1">Ośrodki:</span>
              {allInstituteNames.map((inst) => {
                const active = selectedInstitutes.includes(inst);
                return (
                  <Button
                    key={inst}
                    type="button"
                    size="sm"
                    variant={active ? "secondary" : "outline"}
                    className="h-6 text-[11px] px-2"
                    onClick={() =>
                      setSelectedInstitutes((cur) =>
                        cur.includes(inst) ? cur.filter((x) => x !== inst) : [...cur, inst],
                      )
                    }
                  >
                    {inst}
                  </Button>
                );
              })}
              {selectedInstitutes.length > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[11px] px-2 text-muted-foreground"
                  onClick={() => setSelectedInstitutes([])}
                >
                  Odznacz ośrodki
                </Button>
              ) : null}
            </div>
          </div>

          {periodAverage && periodSim ? (
            <div className="grid min-w-0 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Słupki średniej dla wybranego okresu */}
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    Średnia z <strong className="text-ink">{periodAverage.polls.length}</strong>{" "}
                    badań · data średniej:{" "}
                    <strong className="text-ink">{formatPolishDate(periodAverage.asOfDate)}</strong>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() =>
                      openInSimulator(
                        `Średnia ${startDay} – ${endDay}`,
                        periodAverage.results,
                        `Średnia SejmSim (${weightedMode ? "ważona" : "prosta"}) z okresu ${startDay} – ${endDay} (${periodAverage.polls.length} badań).`,
                      )
                    }
                  >
                    <Play className="mr-1.5 h-3 w-3" /> Wczytaj do symulatora
                  </Button>
                </div>

                <div className="divide-y divide-border/70">
                  {Object.entries(periodAverage.results)
                    .filter(([id]) => id !== "inne")
                    .sort((a, b) => b[1] - a[1])
                    .map(([id, value]) => {
                      const party = pollPartyMeta(id);
                      const margin = periodAverage.margins[id];
                      const thr = electoralThreshold(id);
                      const baseVal = currentBaseline?.results[id];
                      const delta =
                        baseVal != null ? Math.round((value - baseVal) * 10) / 10 : null;
                      const seats = periodSim.seatsByParty[id] ?? 0;
                      const isHistorical = id === "td";
                      return (
                        <div key={id} className="py-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <div className="flex min-w-0 items-center gap-2">
                              {isHistorical ? (
                                <span
                                  className="h-3 w-3 shrink-0 rounded-full"
                                  style={{ background: party.color }}
                                />
                              ) : (
                                <PartyLogo id={id} size={18} />
                              )}
                              <span className="font-semibold text-ink truncate">
                                {party.name}
                              </span>
                              {isHistorical ? (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                  2023–2025
                                </span>
                              ) : thr != null && value < thr ? (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                  &lt; {thr}%
                                </span>
                              ) : null}
                            </div>
                            <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                              {delta != null && delta !== 0 ? (
                                <span
                                  className={`num text-[11px] font-medium ${
                                    delta > 0
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-rose-600 dark:text-rose-400"
                                  }`}
                                  title="Różnica względem bieżącej 30-dniowej średniej SejmSim"
                                >
                                  {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs 30d
                                </span>
                              ) : null}
                              <span className="num font-bold text-ink">
                                {value.toFixed(1)}%
                                {margin != null ? (
                                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                                    ±{margin.toFixed(1)}
                                  </span>
                                ) : null}
                              </span>
                              <span className="num w-14 text-right text-xs font-semibold text-primary">
                                {isHistorical ? "—" : `${seats} m.`}
                              </span>
                            </div>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, value * 2.2)}%`,
                                background: party.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Podgląd Sejmu 460 mandatów dla wybranego okresu */}
              <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-border/80 bg-surface/70 p-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-ink flex items-center gap-1.5">
                      <Scale className="h-4 w-4 text-primary" /> Podział 460 mandatów (D&apos;Hondt)
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      Próg większości: {MAJORITY}
                    </span>
                  </div>
                  <div className="mt-2">
                    <Hemicycle seatsByParty={periodSim.seatsByParty} />
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="rounded-lg border border-border/70 bg-background/60 p-3 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="font-semibold text-ink">
                        Koalicja 15 X (KO+NL+PSL+PL2050+Razem)
                      </span>
                      <span
                        className={`num font-bold ${
                          periodCoalition15xSeats >= MAJORITY
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {periodCoalition15xSeats} / 460
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-orange-500 transition-all"
                        style={{ width: `${(periodCoalition15xSeats / 460) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-border/70 bg-background/60 p-3 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="font-semibold text-ink">Prawica (PiS+Konf+KKP+R+)</span>
                      <span
                        className={`num font-bold ${
                          periodRightBlocSeats >= MAJORITY
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {periodRightBlocSeats} / 460
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-blue-700 transition-all"
                        style={{ width: `${(periodRightBlocSeats / 460) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Brak sondaży pasujących do wybranego przedziału dat i filtrów. Rozszerz zakres suwaka
              lub zresetuj filtry.
            </p>
          )}
        </section>

        <section className="panel p-5 sm:p-6 space-y-4" aria-labelledby="average-tools-heading">
          <div>
            <p className="eyebrow">Średnia i dobór badań</p>
            <h2 id="average-tools-heading" className="font-display text-xl font-bold text-ink mt-1">
              Średnia SejmSim, niezdecydowani i trend
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Przełącz podstawę średniej, wybierz konkretne badania albo ośrodki i zobacz, jak
              średnia zmienia się w czasie. Przy każdym sondażu poniżej widać niezdecydowanych i,
              jeśli ośrodek je podał, deklarowaną frekwencję.
            </p>
          </div>
          <PollAverageWorkbench
            polls={visiblePolls}
            now={now}
            en={en}
            mode={normalizationMode}
            onModeChange={setNormalizationMode}
          />
        </section>

        {/* Sekcja wykresów w czasie */}
        <section className="panel p-5 sm:p-6 space-y-5" aria-labelledby="charts-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Wizualizacja w czasie</p>
              <h2
                id="charts-heading"
                className="font-display text-xl font-bold text-ink flex items-center gap-2 mt-1"
              >
                <TrendingUp className="h-5 w-5 text-primary" /> Wykresy i dynamika poparcia
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={chartMode === "parties" ? "default" : "outline"}
                className="h-8 text-xs"
                onClick={() => setChartMode("parties")}
              >
                Trendy partii
              </Button>
              <Button
                type="button"
                size="sm"
                variant={chartMode === "blocs" ? "default" : "outline"}
                className="h-8 text-xs"
                onClick={() => setChartMode("blocs")}
              >
                Bloki polityczne
              </Button>
              <Button
                type="button"
                size="sm"
                variant={chartMode === "house" ? "default" : "outline"}
                className="h-8 text-xs"
                onClick={() => setChartMode("house")}
              >
                Efekt ośrodka (House effect)
              </Button>
            </div>
          </div>

          {chartMode === "parties" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {TRACKED_PARTIES.map((pid) => {
                    const p = pollPartyMeta(pid);
                    const active = chartParties.includes(pid);
                    return (
                      <Button
                        key={pid}
                        type="button"
                        size="sm"
                        variant={active ? "secondary" : "outline"}
                        className="h-7 gap-1.5 px-2.5 text-xs"
                        onClick={() => toggleChartParty(pid)}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ background: chartPartyColor(pid, dark) }} />
                        {p.short}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={showMovingAvg ? "secondary" : "outline"}
                  className="h-7 text-xs"
                  onClick={() => setShowMovingAvg((v) => !v)}
                >
                  {showMovingAvg ? "Ukryj średnią i zakres" : "Pokaż średnią i zakres (28d)"}
                </Button>
              </div>

              <div className="h-[380px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartSeries}
                      margin={{ top: 12, right: 16, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.22} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={34} tickFormatter={(v) => String(v).slice(0, 7)} />
                      <YAxis domain={[0, 44]} unit="%" tick={{ fontSize: 11 }} />
                      <ReferenceLine
                        y={5}
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                        label={{ value: "5%", position: "right", fontSize: 10 }}
                      />
                      <ReferenceLine
                        y={8}
                        stroke="#f97316"
                        strokeDasharray="4 4"
                        label={{ value: "8%", position: "right", fontSize: 10 }}
                      />
                      {chartSeries.some(
                        (d) => String(d.date) >= startDay && String(d.date) <= endDay,
                      ) ? (
                        <ReferenceArea
                          x1={
                            chartSeries.find((d) => String(d.date) >= startDay)?.date as
                              string | undefined
                          }
                          x2={
                            [...chartSeries].reverse().find((d) => String(d.date) <= endDay)
                              ?.date as string | undefined
                          }
                          fill="#f97316"
                          fillOpacity={0.07}
                        />
                      ) : null}
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        labelFormatter={(label, payload) => {
                          const item = payload?.[0]?.payload as Record<string, unknown> | undefined;
                          return item
                            ? `${formatPolishDate(String(label))} · ${item.institute} (N=${item.sampleSize ?? "?"})`
                            : String(label);
                        }}
                        formatter={(value: unknown, name: string) => {
                          if (Array.isArray(value) && value.length === 2) {
                            return [`${Number(value[0]).toFixed(1)}–${Number(value[1]).toFixed(1)}%`, name];
                          }
                          if (typeof value === "number") return [`${value.toFixed(1)}%`, name];
                          return ["—", name];
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      {showMovingAvg
                        ? chartParties.map((pid) => {
                            const party = pollPartyMeta(pid);
                            const stroke = chartPartyColor(pid, dark);
                            return (
                              <Area
                                key={`range_${pid}`}
                                type="monotone"
                                dataKey={`range_${pid}`}
                                name={`${party.short} (zakres)`}
                                fill={stroke}
                                fillOpacity={0.12}
                                stroke="none"
                                connectNulls={false}
                                isAnimationActive={false}
                                legendType="none"
                              />
                            );
                          })
                        : null}
                      {chartParties.map((pid) => {
                        const party = pollPartyMeta(pid);
                        const stroke = chartPartyColor(pid, dark);
                        return (
                          <Line
                            key={pid}
                            type="linear"
                            dataKey={pid}
                            name={showMovingAvg ? `${party.short} (badanie)` : party.short}
                            stroke={showMovingAvg ? "none" : stroke}
                            strokeWidth={showMovingAvg ? 0 : 1.7}
                            dot={{
                              r: showMovingAvg ? 2.1 : 2.3,
                              fill: stroke,
                              fillOpacity: showMovingAvg ? 0.45 : 0.85,
                              strokeWidth: 0,
                            }}
                            activeDot={{ r: 4.5, fill: stroke, strokeWidth: 0 }}
                            connectNulls={false}
                            isAnimationActive={false}
                            legendType={showMovingAvg ? "none" : "line"}
                          />
                        );
                      })}
                      {showMovingAvg
                        ? chartParties.map((pid) => {
                            const party = pollPartyMeta(pid);
                            const stroke = chartPartyColor(pid, dark);
                            return (
                              <Line
                                key={`ma_${pid}`}
                                type="monotone"
                                dataKey={`ma_${pid}`}
                                name={party.short}
                                stroke={stroke}
                                strokeWidth={2.25}
                                dot={false}
                                activeDot={{ r: 4.5 }}
                                connectNulls={false}
                                isAnimationActive={false}
                              />
                            );
                          })
                        : null}
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Kropki to wyniki pojedynczych badań, główna linia to 28-dniowa średnia ważona, a
                półprzezroczysty pas pokazuje rozpiętość od najsłabszego do najsilniejszego sondażu
                w tym oknie. Pomarańczowe tło odpowiada zakresowi Start–End.
              </p>
            </div>
          ) : null}

          {chartMode === "blocs" ? (
            <div className="space-y-3">
              <div className="h-[340px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartSeries}
                      margin={{ top: 12, right: 16, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={28} />
                      <YAxis domain={[0, 60]} unit="%" tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Area
                        type="monotone"
                        dataKey="bloc15x"
                        name="Koalicja 15 X (KO+NL+PSL+PL2050+Razem)"
                        stroke="#F26722"
                        fill="#F26722"
                        fillOpacity={0.18}
                        strokeWidth={2.5}
                      />
                      <Area
                        type="monotone"
                        dataKey="blocRight"
                        name="Blok prawicowy (PiS+Konf+KKP+R+)"
                        stroke="#14357F"
                        fill="#14357F"
                        fillOpacity={0.18}
                        strokeWidth={2.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Suma poparcia ugrupowań przypisanych do bloków w kolejnych sondażach (bez korekty o
                progi wyborcze).
              </p>
            </div>
          ) : null}

          {chartMode === "house" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground mr-1">
                  Odchylenie ośrodków dla partii:
                </span>
                {TRACKED_PARTIES.map((pid) => (
                  <Button
                    key={pid}
                    type="button"
                    size="sm"
                    variant={houseParty === pid ? "default" : "outline"}
                    className="h-7 text-xs px-2.5"
                    onClick={() => setHouseParty(pid)}
                  >
                    {PARTY_MAP[pid]?.short ?? pollPartyMeta(pid).short}
                  </Button>
                ))}
              </div>
              <div className="h-[300px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={houseEffectData}
                      margin={{ top: 12, right: 20, left: -8, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="institute" tick={{ fontSize: 11 }} />
                      <YAxis unit=" pkt" tick={{ fontSize: 11 }} />
                      <ReferenceLine y={0} stroke="#64748b" />
                      <Tooltip
                        formatter={(value: unknown, _name, item) => [
                          `${Number(value) > 0 ? "+" : ""}${value} pkt proc. (śr. ${item?.payload?.mean}%, n=${item?.payload?.count} bad.)`,
                          "Odchylenie od średniej okresu",
                        ]}
                        contentStyle={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="diff"
                        fill={pollPartyMeta(houseParty).color}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Pokazuje średnią różnicę (w pkt proc.) wyników danego ośrodka względem średniej ze
                wszystkich sondaży w wybranym oknie Start–End.
              </p>
            </div>
          ) : null}
        </section>

        {/* Pełne dane każdego sondażu */}
        <section className="panel p-5 sm:p-6 space-y-5" aria-labelledby="all-polls-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Pełny zbiór badań</p>
              <h2
                id="all-polls-heading"
                className="font-display text-xl font-bold text-ink flex items-center gap-2 mt-1"
              >
                <BarChart3 className="h-5 w-5 text-primary" /> Wszystkie sondaże (
                {filteredListPolls.length} / {visiblePolls.length})
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Kompletne dane z każdego badania: termin realizacji, próba, metoda, błąd
                statystyczny ±95%, waga w oknie, niezdecydowani, delty i podział 460 mandatów dla
                pojedynczego sondażu.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() =>
                  downloadFile(
                    `sejmsim-sondaze-${lastPollsUpdate}.csv`,
                    pollsToCsv(filteredListPolls),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                <Download className="mr-1.5 h-3.5 w-3.5" /> CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() =>
                  downloadFile(
                    `sejmsim-sondaze-${lastPollsUpdate}.json`,
                    JSON.stringify(filteredListPolls, null, 2),
                    "application/json",
                  )
                }
              >
                <Download className="mr-1.5 h-3.5 w-3.5" /> JSON
              </Button>
            </div>
          </div>

          {/* Pasek kontroli listy */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-surface/50 p-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Szukaj ośrodka, tytułu, ID..."
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <Button
                type="button"
                size="sm"
                variant={onlyWindowPolls ? "secondary" : "outline"}
                className="h-8 text-xs"
                onClick={() => setOnlyWindowPolls((v) => !v)}
              >
                {onlyWindowPolls ? "Tylko w oknie Start–End" : "Wszystkie daty"}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sortowanie sondaży"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
              >
                <option value="newest">Od najnowszych</option>
                <option value="oldest">Od najstarszych</option>
                <option value="sample">Największa próba (N)</option>
                <option value="party">Najwyższy wynik partii</option>
              </select>

              {sortBy === "party" ? (
                <select
                  aria-label="Partia do sortowania"
                  value={sortParty}
                  onChange={(e) => setSortParty(e.target.value)}
                  className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                >
                  {TRACKED_PARTIES.map((pid) => (
                    <option key={pid} value={pid}>
                      {PARTY_MAP[pid]?.short ?? pid}
                    </option>
                  ))}
                </select>
              ) : null}

              <div className="flex rounded-md border border-border overflow-hidden">
                <Button
                  type="button"
                  size="sm"
                  variant={viewMode === "cards" ? "secondary" : "ghost"}
                  className="h-8 rounded-none px-2.5 text-xs"
                  onClick={() => setViewMode("cards")}
                >
                  <Layers className="mr-1 h-3.5 w-3.5" /> Karty
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={viewMode === "table" ? "secondary" : "ghost"}
                  className="h-8 rounded-none px-2.5 text-xs"
                  onClick={() => setViewMode("table")}
                >
                  <TableIcon className="mr-1 h-3.5 w-3.5" /> Tabela
                </Button>
              </div>
            </div>
          </div>

          {viewMode === "cards" ? (
            <div className="space-y-3">
              {filteredListPolls.map((poll) => {
                const isOpen = expandedIds.has(poll.id);
                const weightPct = periodAverage?.weightShareByPollId[poll.id];
                const fwDays = diffDays(poll.fieldworkFrom, poll.fieldworkTo);
                const pubLag = diffDays(poll.fieldworkTo, poll.publishedAt);
                const sumResults = Object.values(poll.results ?? {}).reduce((a, b) => a + b, 0);
                const undecided = undecidedDisplay(poll);
                const prevSame = prevPollBySameInstitute.get(poll.id);
                const singleSim = isOpen
                  ? simulate(
                      scenarioFromNationalShares(poll.institute ?? poll.id, poll.results ?? {}),
                    )
                  : null;

                return (
                  <article
                    key={poll.id}
                    className="rounded-xl border border-border/80 bg-surface/75 p-4 transition-colors hover:border-primary/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-ink">
                            {poll.institute ?? "Ośrodek niepodany"}
                          </h3>
                          {poll.commissioner && !poll.institute?.includes(poll.commissioner) ? (
                            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                              dla: {poll.commissioner}
                            </span>
                          ) : null}
                          {weightPct != null && weightPct > 0 ? (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                              waga w oknie: {weightPct.toFixed(1)}%
                            </span>
                          ) : null}
                        </div>

                        {poll.publicationTitle ? (
                          <p className="text-xs text-foreground/90">{poll.publicationTitle}</p>
                        ) : null}

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground pt-0.5">
                          <span>
                            Publikacja:{" "}
                            <strong className="text-ink">
                              {formatPolishDate(poll.publishedAt)}
                            </strong>
                            {pubLag != null ? ` (+${pubLag} d. po badaniu)` : ""}
                          </span>
                          <span>
                            Badanie:{" "}
                            <strong className="text-ink">
                              {poll.fieldworkFrom
                                ? `${formatPolishDate(poll.fieldworkFrom)}${
                                    poll.fieldworkTo && poll.fieldworkTo !== poll.fieldworkFrom
                                      ? ` – ${formatPolishDate(poll.fieldworkTo)}`
                                      : ""
                                  }`
                                : "brak danych"}
                            </strong>
                            {fwDays != null ? ` (${fwDays + 1} d.)` : ""}
                          </span>
                          <span>
                            Próba:{" "}
                            <strong className="text-ink">N = {poll.sampleSize ?? "n/a"}</strong>
                          </span>
                          <span>
                            Metoda:{" "}
                            <strong className="text-ink">{poll.method ?? "niepodana"}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {poll.sourceUrl ? (
                          <Button variant="outline" size="sm" asChild className="h-8 text-xs">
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
                            >
                              Źródło <ExternalLink className="ml-1 h-3 w-3" />
                            </a>
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() =>
                            openInSimulator(
                              `${shortInstitute(poll.institute)} (${poll.publishedAt})`,
                              poll.results ?? {},
                              `${poll.publicationTitle ?? poll.institute ?? ""} · ${poll.sourceUrl ?? ""}`.trim(),
                            )
                          }
                        >
                          <Play className="mr-1 h-3 w-3" /> Symuluj
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => toggleExpand(poll.id)}
                          aria-expanded={isOpen}
                        >
                          {isOpen ? (
                            <>
                              Zwiń <ChevronUp className="ml-1 h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Pełne dane <ChevronDown className="ml-1 h-3.5 w-3.5" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="mt-2">
                      <PollMetaNotes poll={poll} en={en} />
                    </div>

                    {/* Krótki pasek top wyników zawsze widoczny */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {Object.entries(poll.results ?? {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([pid, val]) => (
                          <span
                            key={pid}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-background/70 px-2 py-1 text-xs"
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ background: pollPartyMeta(pid).color }}
                            />
                            <span className="text-muted-foreground">
                              {pollPartyMeta(pid).short}
                            </span>
                            <strong className="num text-ink">{val.toFixed(1)}%</strong>
                          </span>
                        ))}
                    </div>

                    {isOpen && singleSim ? (
                      <div className="mt-4 space-y-4 border-t border-border/70 pt-4">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                          <div className="rounded-lg bg-background/60 border border-border/60 p-2.5">
                            <p className="text-[11px] text-muted-foreground">Identyfikator (ID)</p>
                            <p className="font-mono font-semibold text-ink mt-0.5">{poll.id}</p>
                          </div>
                          <div className="rounded-lg bg-background/60 border border-border/60 p-2.5">
                            <p className="text-[11px] text-muted-foreground">Szczegóły metody</p>
                            <p className="text-ink mt-0.5">
                              {poll.methodDetail ?? poll.method ?? "nie podano w źródle"}
                            </p>
                          </div>
                          <div className="rounded-lg bg-background/60 border border-border/60 p-2.5">
                            <p className="text-[11px] text-muted-foreground">
                              Suma zadeklarowanych partii
                            </p>
                            <p className="num font-semibold text-ink mt-0.5">
                              {sumResults.toFixed(2)}%
                              {undecided ? (
                                <span className="text-muted-foreground font-normal">
                                  {" "}
                                  (
                                  {undecided.explicit ? "niezdecydowani" : "pozostałe / niezdecyd."}
                                  : {undecided.percent.toFixed(1)}%)
                                </span>
                              ) : null}
                              {typeof poll.turnout === "number" ? (
                                <span className="text-muted-foreground font-normal">
                                  {" "}
                                  · deklarowana frekwencja: {poll.turnout.toFixed(1)}%
                                </span>
                              ) : null}
                            </p>
                          </div>
                          <div className="rounded-lg bg-background/60 border border-border/60 p-2.5">
                            <p className="text-[11px] text-muted-foreground">
                              Symulacja D&apos;Hondta (460 m.)
                            </p>
                            <p className="num font-semibold text-primary mt-0.5">
                              Koalicja 15 X:{" "}
                              {COALITION_15X.reduce(
                                (s, id) => s + (singleSim.seatsByParty[id] ?? 0),
                                0,
                              )}{" "}
                              · Prawica:{" "}
                              {RIGHT_BLOC.reduce(
                                (s, id) => s + (singleSim.seatsByParty[id] ?? 0),
                                0,
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-border text-muted-foreground">
                                <th className="py-1.5 pr-3">Komitet</th>
                                <th className="py-1.5 px-2 text-right">Wynik</th>
                                <th className="py-1.5 px-2 text-right">Błąd ±95%</th>
                                <th className="py-1.5 px-2 text-right">vs średnia okresu</th>
                                <th className="py-1.5 px-2 text-right">
                                  vs poprzednie {shortInstitute(poll.institute)}
                                </th>
                                <th className="py-1.5 pl-2 text-right">Mandaty (D&apos;Hondt)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(poll.results ?? {})
                                .sort((a, b) => b[1] - a[1])
                                .map(([pid, val]) => {
                                  const party = PARTY_MAP[pid];
                                  const err = proportionMargin(val, poll.sampleSize);
                                  const perVal = periodAverage?.results[pid];
                                  const diffAvg =
                                    perVal != null ? Math.round((val - perVal) * 10) / 10 : null;
                                  const prevVal = prevSame?.results?.[pid];
                                  const diffPrev =
                                    prevVal != null ? Math.round((val - prevVal) * 10) / 10 : null;
                                  const seats = singleSim.seatsByParty[pid] ?? 0;

                                  return (
                                    <tr key={pid} className="border-b border-border/50">
                                      <td className="py-1.5 pr-3 font-medium text-ink flex items-center gap-2">
                                        {pid === "td" ? (
                                          <span
                                            className="h-3 w-3 shrink-0 rounded-full"
                                            style={{ background: pollPartyMeta(pid).color }}
                                          />
                                        ) : (
                                          <PartyLogo id={pid} size={15} />
                                        )}
                                        <span>{pollPartyMeta(pid).name}</span>
                                      </td>
                                      <td className="num py-1.5 px-2 text-right font-bold text-ink">
                                        {val.toFixed(2).replace(/\.00$/, ".0")}%
                                      </td>
                                      <td className="num py-1.5 px-2 text-right text-muted-foreground">
                                        {err != null ? `±${err.toFixed(1)}` : "—"}
                                      </td>
                                      <td className="num py-1.5 px-2 text-right">
                                        {diffAvg != null ? (
                                          <span
                                            className={
                                              diffAvg > 0
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : diffAvg < 0
                                                  ? "text-rose-600 dark:text-rose-400"
                                                  : "text-muted-foreground"
                                            }
                                          >
                                            {diffAvg > 0
                                              ? `+${diffAvg.toFixed(1)}`
                                              : diffAvg.toFixed(1)}
                                          </span>
                                        ) : (
                                          "—"
                                        )}
                                      </td>
                                      <td className="num py-1.5 px-2 text-right">
                                        {diffPrev != null ? (
                                          <span
                                            className={
                                              diffPrev > 0
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : diffPrev < 0
                                                  ? "text-rose-600 dark:text-rose-400"
                                                  : "text-muted-foreground"
                                            }
                                          >
                                            {diffPrev > 0
                                              ? `+${diffPrev.toFixed(1)}`
                                              : diffPrev.toFixed(1)}
                                          </span>
                                        ) : (
                                          "—"
                                        )}
                                      </td>
                                      <td className="num py-1.5 pl-2 text-right font-semibold text-primary">
                                        {pid === "inne" || pid === "td" ? "—" : seats}
                                      </td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50">
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 px-3">Publikacja</th>
                    <th className="py-2 px-3">Ośrodek</th>
                    <th className="py-2 px-2 text-right">N</th>
                    <th className="py-2 px-2">Metoda</th>
                    <th className="py-2 px-2 text-right">Niezdecyd.</th>
                    <th className="py-2 px-2 text-right">Frekwencja</th>
                    {KNOWN_RESULT_KEYS.map((pid) => (
                      <th key={pid} className="py-2 px-2 text-right">
                        {pollPartyMeta(pid).short}
                      </th>
                    ))}
                    <th className="py-2 px-3">Źródło</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredListPolls.map((poll) => (
                    <tr key={poll.id} className="hover:bg-muted/30">
                      <td className="py-2 px-3 num whitespace-nowrap">{poll.publishedAt ?? "—"}</td>
                      <td className="py-2 px-3 font-medium text-ink">
                        {shortInstitute(poll.institute)}
                        {poll.commissioner ? (
                          <span className="block text-[10px] text-muted-foreground">
                            {poll.commissioner}
                          </span>
                        ) : null}
                      </td>
                      <td className="py-2 px-2 num text-right">{poll.sampleSize ?? "—"}</td>
                      <td className="py-2 px-2">{poll.method ?? "—"}</td>
                      <td className="py-2 px-2 num text-right">
                        {undecidedDisplay(poll)
                          ? `${undecidedDisplay(poll)!.percent.toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="py-2 px-2 num text-right">
                        {typeof poll.turnout === "number" ? `${poll.turnout.toFixed(1)}%` : "—"}
                      </td>
                      {KNOWN_RESULT_KEYS.map((pid) => (
                        <td key={pid} className="py-2 px-2 num text-right">
                          {poll.results?.[pid] != null ? `${poll.results[pid]!.toFixed(1)}%` : "—"}
                        </td>
                      ))}
                      <td className="py-2 px-3">
                        {poll.sourceUrl ? (
                          <a
                            href={poll.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            Link <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <SiteFooter className="relative z-10 mt-8" />
    </div>
  );
}
