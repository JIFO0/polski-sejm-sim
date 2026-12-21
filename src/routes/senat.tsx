import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  Copy,
  Check,
  Landmark,
  Map as MapIcon,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import { ParticleField } from "@/components/ParticleField";
import { SenateDistrictDrawer } from "@/components/SenateDistrictDrawer";
import { SenateMap, type SenateMapMode } from "@/components/SenateMap";
import { SenatePactBuilder } from "@/components/SenatePactBuilder";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PARTY_MAP } from "@/data/parties";
import { SENATE_PACT_PRESETS } from "@/data/senatePactPresets";
import { useLanguage } from "@/lib/i18n";
import { computePollAverage, formatPolishDate, usePollsState } from "@/lib/poll-average";
import {
  SENATE_ACTIVE_PARTIES,
  SENATE_MAJORITY,
  SENATE_STORAGE_KEY,
  SENATE_TOTAL_SEATS,
  computeSenateSwingCurve,
  createDefaultSenateScenario,
  decodeSenateFromHash,
  encodeSenateToHash,
  simulateSenate,
  type SenateScenario,
} from "@/lib/senate-simulation";
import { scenarioFromNationalShares, simulate } from "@/lib/simulation";

const TITLE = "Symulator Senatu RP (100 JOW) i paktów senackich | SejmSim 2027";
const DESCRIPTION =
  "Interaktywny symulator wyborów do Senatu RP w 100 jednomandatowych okręgach (JOW). Testuj różne pakty senackie, macierz przepływów głosów, efekt kandydata, okręgi stykowe i relację z większością 3/5 w Sejmie.";

export const Route = createFileRoute("/senat")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://sejmsim.pl/senat" }],
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sejmsim.pl/senat" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: SenateSimulatorPage,
});

function SenateSimulatorPage() {
  const lang = useLanguage();
  const en = lang === "en";
  const { polls: activePolls } = usePollsState();
  const [mounted, setMounted] = useState(false);

  const pollAvg = useMemo(() => computePollAverage(new Date(), activePolls), [activePolls]);
  const defaultNational = useMemo<Record<string, number>>(() => {
    if (pollAvg?.results) return pollAvg.results;
    return {
      ko: 31.5,
      pis: 21.5,
      konf: 13.5,
      kkp: 8.0,
      nl: 6.5,
      rp: 4.5,
      razem: 4.5,
      psl: 3.5,
      pl2050: 1.5,
    };
  }, [pollAvg]);

  const [scenario, setScenario] = useState<SenateScenario>(() =>
    createDefaultSenateScenario(defaultNational, "pakt15x-vs-split-right"),
  );
  const [activePresetId, setActivePresetId] = useState<string | null>("pakt15x-vs-split-right");
  const [comparePresetId, setComparePresetId] = useState<string>("bloc-vs-bloc");
  const [hemiView, setHemiView] = useState<"entity" | "party">("entity");
  const [mapMode, setMapMode] = useState<SenateMapMode>("winner");
  const [selectedId, setSelectedId] = useState<number | null>(5);
  const [copied, setCopied] = useState(false);
  const [showNationalSliders, setShowNationalSliders] = useState(false);

  // Hydrate from URL hash or localStorage once mounted
  useEffect(() => {
    setMounted(true);
    try {
      const hash = window.location.hash;
      if (hash.startsWith("#senat=")) {
        const decoded = decodeSenateFromHash(hash.slice(7));
        if (decoded) {
          setScenario(decoded);
          setActivePresetId(null);
          return;
        }
      }
      const saved = window.localStorage.getItem(SENATE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SenateScenario;
        if (parsed?.version === 1 && Array.isArray(parsed.pacts)) {
          setScenario(parsed);
          setActivePresetId(null);
        }
      }
    } catch {
      // Ignore invalid client storage
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(SENATE_STORAGE_KEY, JSON.stringify(scenario));
    } catch {
      // Ignore storage quota issues
    }
  }, [scenario, mounted]);

  const result = useMemo(() => simulateSenate(scenario), [scenario]);

  // Companion Sejm projection (for 3/5 Senate-veto override indicator!)
  const sejmCompanion = useMemo(() => {
    const s = scenarioFromNationalShares("Senat — towarz. Sejm", scenario.nationalShares);
    return simulate(s);
  }, [scenario.nationalShares]);

  const coalition15xSejm = useMemo(
    () =>
      ["ko", "nl", "psl", "pl2050", "razem"].reduce(
        (sum, id) => sum + (sejmCompanion.seatsByParty[id] ?? 0),
        0,
      ),
    [sejmCompanion],
  );
  const rightBlocSejm = useMemo(
    () =>
      ["pis", "konf", "kkp", "rp"].reduce(
        (sum, id) => sum + (sejmCompanion.seatsByParty[id] ?? 0),
        0,
      ),
    [sejmCompanion],
  );

  // Scenario B comparison
  const compareScenario = useMemo(
    () => createDefaultSenateScenario(scenario.nationalShares, comparePresetId),
    [scenario.nationalShares, comparePresetId],
  );
  const compareResult = useMemo(() => simulateSenate(compareScenario), [compareScenario]);

  const flippedDistricts = useMemo(() => {
    const list: { id: number; name: string; from: string; to: string; fromColor: string; toColor: string }[] = [];
    for (let i = 0; i < result.districts.length; i++) {
      const a = result.districts[i]!;
      const b = compareResult.districts[i]!;
      if (a.winnerId !== b.winnerId) {
        list.push({
          id: a.id,
          name: a.name,
          from: b.winnerLabel,
          to: a.winnerLabel,
          fromColor: b.winnerColor,
          toColor: a.winnerColor,
        });
      }
    }
    return list;
  }, [result, compareResult]);

  // Swing curve between top 2 entities
  const topEntities = useMemo(
    () =>
      Object.entries(result.seatsByEntity)
        .filter(([, seats]) => seats > 0)
        .sort((a, b) => b[1] - a[1]),
    [result],
  );
  const entityAId = topEntities[0]?.[0] ?? "ko";
  const entityBId = topEntities[1]?.[0] ?? "pis";

  const swingCurve = useMemo(
    () => computeSenateSwingCurve(scenario, entityAId, entityBId),
    [scenario, entityAId, entityBId],
  );

  const entityColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const [id, meta] of Object.entries(result.entityMeta)) map[id] = meta.color;
    return map;
  }, [result.entityMeta]);

  const selectedDistrict = useMemo(
    () => result.districts.find((d) => d.id === selectedId) ?? null,
    [result, selectedId],
  );

  const handleSelectPreset = (presetId: string) => {
    const next = createDefaultSenateScenario(scenario.nationalShares, presetId);
    setScenario(next);
    setActivePresetId(presetId);
  };

  const handleScenarioChange = (next: SenateScenario) => {
    setScenario(next);
    setActivePresetId(null);
  };

  const handleResetToPolls = () => {
    const next = createDefaultSenateScenario(defaultNational, "pakt15x-vs-split-right");
    setScenario(next);
    setActivePresetId("pakt15x-vs-split-right");
    try {
      window.localStorage.removeItem(SENATE_STORAGE_KEY);
      window.history.replaceState(null, "", window.location.pathname);
    } catch {
      // ignore
    }
  };

  const handleCopyShareLink = async () => {
    const hash = encodeSenateToHash(scenario);
    const url = `${window.location.origin}/senat#senat=${hash}`;
    window.history.replaceState(null, "", `#senat=${hash}`);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const leaderA = topEntities[0];
  const leaderB = topEntities[1];

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <ParticleField className="pointer-events-none fixed inset-0 z-0 h-dvh w-screen" />
      <FloatingNav mode="about" />

      <header className="relative z-10 border-b border-border bg-surface/85 backdrop-blur-sm">
        <nav
          className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-4 py-3 sm:px-6"
          aria-label="Nawigacja strony Senatu"
        >
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="h-9 px-2.5 sm:px-3">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 sm:mr-1.5 shrink-0" />
                <span className="hidden sm:inline">
                  {en ? "Sejm simulator" : "Symulator Sejmu"}
                </span>
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="h-9 px-2.5 text-xs text-muted-foreground">
              <Link to="/sondaze">{en ? "Polls" : "Sondaże"}</Link>
            </Button>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleCopyShareLink}>
              {copied ? <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copied ? "Skopiowano!" : "Udostępnij link"}
            </Button>
            <LanguageToggle />
            <ThemeToggle />
            <AccessibilityMenu />
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-[1400px] space-y-8 px-4 py-8 sm:px-6">
        {/* Hero */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <p className="eyebrow flex items-center gap-1.5">
                <Landmark className="h-3.5 w-3.5 text-primary" />
                {en ? "Senate of Poland · 100 SMD" : "Senat RP · 100 JOW (ordynacja większościowa)"}
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {en ? "Senate Simulator & Electoral Pacts" : "Symulator Senatu i paktów senackich"}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Testuj scenariusze paktów senackich w 100 jednomandatowych okręgach wyborczych
                (baza powiatowa PKW 2023 + aktywna średnia sondaży SejmSim). Sprawdź wpływ
                lojalności elektoratu, efektu kandydata, premii inkumbenta, spoilerów i głosów z
                zagranicy.
              </p>
            </div>

            <div className="panel px-4 py-3 text-xs space-y-1 shrink-0">
              <p className="text-muted-foreground">Baza poparcia krajowego</p>
              <p className="font-display text-sm font-bold text-ink">
                {pollAvg ? `Średnia SejmSim (${formatPolishDate(pollAvg.asOfDate)})` : "Profil bazowy"}
              </p>
              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  onClick={() => setShowNationalSliders((v) => !v)}
                >
                  <SlidersHorizontal className="mr-1 h-3 w-3" /> Edytuj %
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-[11px]"
                  onClick={handleResetToPolls}
                >
                  <RotateCcw className="mr-1 h-3 w-3" /> Reset
                </Button>
              </div>
            </div>
          </div>

          <OwnWorkNotice />

          {/* Opcjonalne suwaki poparcia krajowego */}
          {showNationalSliders ? (
            <div className="panel p-4 space-y-3">
              <p className="text-xs font-semibold text-ink">
                Poparcie krajowe bazowe (skalowane na 100 JOW przed zawarciem paktów):
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SENATE_ACTIVE_PARTIES.map((pid) => {
                  const p = PARTY_MAP[pid];
                  const val = scenario.nationalShares[pid] ?? 0;
                  return (
                    <div key={pid} className="space-y-1 rounded-lg border border-border/60 bg-background/60 p-2.5">
                      <div className="flex justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-medium text-ink">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: p?.color }} />
                          {p?.short ?? pid}
                        </span>
                        <span className="num font-bold text-ink">{val.toFixed(1)}%</span>
                      </div>
                      <Slider
                        min={0}
                        max={50}
                        step={0.1}
                        value={[val]}
                        onValueChange={(vals) => {
                          if (vals[0] == null) return;
                          handleScenarioChange({
                            ...scenario,
                            nationalShares: {
                              ...scenario.nationalShares,
                              [pid]: Math.round(vals[0] * 10) / 10,
                            },
                          });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </header>

        {/* KPI + Hemicycle 100 */}
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="eyebrow">Skład izby wyższej</p>
                <h2 className="font-display text-xl font-bold text-ink mt-0.5">
                  Podział {SENATE_TOTAL_SEATS} mandatów (większość: {SENATE_MAJORITY})
                </h2>
              </div>
              <div className="flex rounded-md border border-border overflow-hidden">
                <Button
                  type="button"
                  size="sm"
                  variant={hemiView === "entity" ? "secondary" : "ghost"}
                  className="h-8 rounded-none px-2.5 text-xs"
                  onClick={() => setHemiView("entity")}
                >
                  Bloki / pakty
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={hemiView === "party" ? "secondary" : "ghost"}
                  className="h-8 rounded-none px-2.5 text-xs"
                  onClick={() => setHemiView("party")}
                >
                  Partie kandydatów
                </Button>
              </div>
            </div>

            <Hemicycle
              seatsByParty={hemiView === "entity" ? result.seatsByEntity : result.seatsByParty}
              total={SENATE_TOTAL_SEATS}
              colorMap={hemiView === "entity" ? entityColorMap : undefined}
            />

            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(hemiView === "entity" ? result.seatsByEntity : result.seatsByParty)
                .filter(([, n]) => n > 0)
                .sort((a, b) => b[1] - a[1])
                .map(([id, n]) => {
                  const meta =
                    hemiView === "entity"
                      ? result.entityMeta[id]
                      : { name: PARTY_MAP[id]?.name ?? id, short: PARTY_MAP[id]?.short ?? id, color: PARTY_MAP[id]?.color ?? "#64748B", isPact: false };
                  const hasMaj = n >= SENATE_MAJORITY;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-semibold text-ink min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: meta?.color ?? "#64748B" }}
                        />
                        <span className="truncate">{meta?.short ?? id}</span>
                        {hasMaj ? (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            większość
                          </span>
                        ) : null}
                      </span>
                      <span className="num text-sm font-bold text-ink">{n}</span>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Karta konstytucyjna + statystyki niepewności */}
          <div className="panel p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-ink flex items-center gap-2">
              <Scale className="h-4 w-4 text-primary" /> Bilans i relacja z Sejmem
            </h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-muted-foreground">Okręgi stykowe (&lt; 2 p.p.)</p>
                <p className="num mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                  {result.tossupCount}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-muted-foreground">Chwiejne (2–5 p.p.)</p>
                <p className="num mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                  {result.leanCount}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-muted-foreground">Przewaga (5–10 p.p.)</p>
                <p className="num mt-1 text-2xl font-extrabold text-sky-600 dark:text-sky-400">
                  {result.likelyCount}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-muted-foreground">Pewne (≥ 10 p.p.)</p>
                <p className="num mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {result.safeCount}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border/70 bg-surface/70 p-3.5 space-y-2 text-xs leading-relaxed">
              <p className="font-semibold text-ink">
                Odrzucenie weta Senatu (wymaga większości 3/5 w Sejmie — ok. 276 posłów):
              </p>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sejm (Koalicja 15 X):</span>
                  <span className="num font-bold text-ink">
                    {coalition15xSejm} / 460{" "}
                    {coalition15xSejm >= 276 ? "(≥ 3/5)" : coalition15xSejm >= 231 ? "(< 3/5)" : "(mniejszość)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sejm (Blok prawicy):</span>
                  <span className="num font-bold text-ink">
                    {rightBlocSejm} / 460{" "}
                    {rightBlocSejm >= 276 ? "(≥ 3/5)" : rightBlocSejm >= 231 ? "(< 3/5)" : "(mniejszość)"}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                W systemie dwuizbowości niesymetrycznej Senat ma 30 dni na poprawki lub odrzucenie
                ustawy; współdecyduje też o powołaniu RPO, Prezesa NIK, RPD i UODO.
              </p>
            </div>

            <div className="rounded-lg border border-border/70 bg-muted/30 p-3 text-[11px] text-muted-foreground">
              <strong className="text-ink">Referencja historyczna PKW 2023:</strong> Pakt Senacki
              zdobył <strong>66 mandatów</strong> (KO 41, TD 11, NL 9, niezależni 5), a PiS{" "}
              <strong>34 mandaty</strong>. Bezpartyjni Samorządowcy (4,91% głosów w kraju) nie
              zdobyli żadnego mandatu w JOW.
            </div>
          </div>
        </section>

        {/* Kreator paktów senackich */}
        <section className="panel p-5 sm:p-6 space-y-4" aria-labelledby="pact-builder-heading">
          <div>
            <p className="eyebrow">Inżynieria koalicyjna w JOW</p>
            <h2 id="pact-builder-heading" className="font-display text-xl font-bold text-ink mt-1">
              Kreator paktów senackich i przepływów głosów
            </h2>
          </div>
          <SenatePactBuilder
            scenario={scenario}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onChange={handleScenarioChange}
          />
        </section>

        {/* Mapa 100 JOW + Panel okręgu */}
        <section className="space-y-4" aria-labelledby="senate-map-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <MapIcon className="h-3.5 w-3.5 text-primary" /> Geografia 100 JOW
              </p>
              <h2 id="senate-map-heading" className="font-display text-xl font-bold text-ink mt-0.5">
                Mapa okręgów senackich (380 powiatów PKW)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["winner", "Zwycięzca"],
                  ["party", "Partia kandydata"],
                  ["margin", "Przewaga (marża)"],
                  ["diff", "Zmiany vs B"],
                ] as const
              ).map(([m, label]) => (
                <Button
                  key={m}
                  type="button"
                  size="sm"
                  variant={mapMode === m ? "default" : "outline"}
                  className="h-8 text-xs"
                  onClick={() => setMapMode(m)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <SenateMap
              result={result}
              compareResult={compareResult}
              mode={mapMode}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <SenateDistrictDrawer
              districtResult={selectedDistrict}
              scenario={scenario}
              entityMeta={result.entityMeta}
              onChange={handleScenarioChange}
            />
          </div>
        </section>

        {/* Porównanie A vs B + Krzywa wrażliwości na swing */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="panel p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="eyebrow flex items-center gap-1.5">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-primary" /> Co gdyby?
                </p>
                <h2 className="font-display text-lg font-bold text-ink mt-0.5">
                  Porównanie z innym wariantem paktu (B)
                </h2>
              </div>
              <select
                aria-label="Scenariusz B do porównania"
                value={comparePresetId}
                onChange={(e) => setComparePresetId(e.target.value)}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs"
              >
                {SENATE_PACT_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortName}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-muted-foreground">
              Liczba okręgów zmieniających zwycięzcę między bieżącym scenariuszem (A) a wariantem B:{" "}
              <strong className="num text-ink">{flippedDistricts.length} / 100</strong>
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-[11px] text-muted-foreground">Bieżący (A) — liderzy</p>
                {topEntities.slice(0, 3).map(([eid, n]) => (
                  <div key={eid} className="mt-1 flex justify-between font-semibold text-ink">
                    <span>{result.entityMeta[eid]?.short ?? eid}</span>
                    <span className="num">{n}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-border/70 bg-background/60 p-3">
                <p className="text-[11px] text-muted-foreground">Wariant (B) — liderzy</p>
                {Object.entries(compareResult.seatsByEntity)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([eid, n]) => (
                    <div key={eid} className="mt-1 flex justify-between font-semibold text-ink">
                      <span>{compareResult.entityMeta[eid]?.short ?? eid}</span>
                      <span className="num">{n}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="max-h-52 overflow-y-auto rounded-lg border border-border/60 divide-y divide-border/50 text-xs">
              {flippedDistricts.length === 0 ? (
                <p className="p-3 text-muted-foreground">Brak różnic mandatowych między wariantem A i B.</p>
              ) : (
                flippedDistricts.slice(0, 25).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedId(f.id)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-muted/40"
                  >
                    <span className="truncate text-ink">
                      <strong>#{f.id}</strong> {f.name}
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0 text-[11px]">
                      <span style={{ color: f.fromColor }}>{f.from}</span>
                      <span className="text-muted-foreground">→</span>
                      <strong style={{ color: f.toColor }}>{f.to}</strong>
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="panel p-5 space-y-4">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-primary" /> Analiza punktu przełamania
              </p>
              <h2 className="font-display text-lg font-bold text-ink mt-0.5">
                Wrażliwość na swing ({result.entityMeta[entityAId]?.short ?? entityAId} vs{" "}
                {result.entityMeta[entityBId]?.short ?? entityBId})
              </h2>
            </div>

            <div className="h-[260px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={swingCurve} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="swing" tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}`} tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <ReferenceLine y={SENATE_MAJORITY} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "51", position: "right", fontSize: 10 }} />
                    <ReferenceLine x={0} stroke="#64748b" />
                    <Tooltip
                      labelFormatter={(v) => `Swing: ${Number(v) > 0 ? "+" : ""}${v} p.p.`}
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    {leaderA ? (
                      <Line
                        type="monotone"
                        dataKey="entityASeats"
                        name={result.entityMeta[entityAId]?.short ?? entityAId}
                        stroke={result.entityMeta[entityAId]?.color ?? "#F26722"}
                        strokeWidth={2.5}
                        dot={{ r: 2.5 }}
                      />
                    ) : null}
                    {leaderB ? (
                      <Line
                        type="monotone"
                        dataKey="entityBSeats"
                        name={result.entityMeta[entityBId]?.short ?? entityBId}
                        stroke={result.entityMeta[entityBId]?.color ?? "#14357F"}
                        strokeWidth={2.5}
                        dot={{ r: 2.5 }}
                      />
                    ) : null}
                  </LineChart>
                </ResponsiveContainer>
              ) : null}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Przesuwa poparcie krajowe między dwoma największymi blokami od −8 do +8 p.p. Czerwona
              linia wskazuje większość 51 mandatów w Senacie.
            </p>
          </div>
        </section>

        {/* Najbardziej stykowe okręgi */}
        <section className="panel p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-primary" /> Lista kontrolna
              </p>
              <h2 className="font-display text-xl font-bold text-ink mt-0.5">
                15 najbardziej stykowych okręgów
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-3">Okręg</th>
                  <th className="py-2 px-2">1. miejsce</th>
                  <th className="py-2 px-2">2. miejsce</th>
                  <th className="py-2 px-2 text-right">Różnica (p.p.)</th>
                  <th className="py-2 pl-2 text-right">Szac. różnica głosów</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {result.closestDistricts.slice(0, 15).map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => setSelectedId(d.id)}
                    className={`cursor-pointer hover:bg-muted/40 ${selectedId === d.id ? "bg-primary/5" : ""}`}
                  >
                    <td className="py-2 pr-3 font-medium text-ink">
                      <strong className="num">#{d.id}</strong> {d.name}
                    </td>
                    <td className="py-2 px-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <span className="h-2 w-2 rounded-full" style={{ background: d.winnerColor }} />
                        {d.winnerLabel} ({PARTY_MAP[d.winnerPartyId]?.short ?? d.winnerPartyId}) ·{" "}
                        <span className="num">{d.winnerShare.toFixed(1)}%</span>
                      </span>
                    </td>
                    <td className="py-2 px-2 text-muted-foreground">
                      {d.runnerUpLabel ?? "—"} ·{" "}
                      <span className="num">{d.runnerUpShare.toFixed(1)}%</span>
                    </td>
                    <td className="num py-2 px-2 text-right font-semibold text-rose-600 dark:text-rose-400">
                      +{d.marginPp.toFixed(2)} p.p.
                    </td>
                    <td className="num py-2 pl-2 text-right text-muted-foreground">
                      ~{d.marginVotes.toLocaleString("pl-PL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <SiteFooter className="relative z-10 mt-8" />
    </div>
  );
}
