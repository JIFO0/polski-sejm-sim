import { useSyncExternalStore } from "react";
import { z } from "zod";

import { DISTRICTS } from "@/data/districts";
import { PARTIES } from "@/data/parties";
import electionSilenceJson from "@/data/election-silence.json";
import pollsJson from "@/data/polls.json";

/**
 * Własna średnia sondażowa SejmSim.
 *
 * Serwis nie kopiuje cudzych średnich. Każdy wpis w `src/data/polls.json` to
 * jedno publicznie opublikowane badanie. Średnią liczy wyłącznie ten moduł.
 *
 * Dobór sondaży (stan na datę odniesienia `asOf`):
 * 1. Do średniej wchodzi badanie z datą publikacji nie późniejszą niż `asOf`
 *    i z niepustymi wynikami. Brak daty publikacji albo brak wyników wyklucza
 *    wpis ze średniej (zostaje tylko w zbiorze).
 * 2. Najpierw bierzemy sondaże z okna `POLL_WINDOW_DAYS` dni (data publikacji).
 * 3. Gdy w oknie jest mniej niż `POLL_MIN_COUNT`, dokładamy starsze, aż do
 *    `POLL_MIN_COUNT`, ale nigdy więcej niż `POLL_MAX_COUNT` najnowszych.
 * 4. W czasie ciszy wyborczej `asOf` jest początkiem ciszy: badań opublikowanych
 *    w trakcie ciszy nie pokazujemy i nie wliczamy.
 *
 * Wagi:
 * - świeżość: połowiczny zanik co `POLL_HALF_LIFE_DAYS` dni od daty publikacji
 *   (albo od `fieldworkTo`, gdy daty publikacji brak — taki wpis i tak nie
 *   wchodzi do średniej);
 * - próba: `sampleSize / POLL_SAMPLE_REFERENCE`. Gdy liczebność jest null,
 *   waga próby wynosi 1. Nie dopisujemy zgadywanej liczby respondentów.
 * - waga sondażu = świeżość × waga próby.
 *
 * Wynik partii to ważona średnia tylko z tych sondaży, które tę partię podały.
 * Brak partii w badaniu nie jest zerem. Domyślnie udziały partii z każdego
 * sondażu przeliczamy proporcjonalnie do 100% (bez niezdecydowanych), żeby
 * badania surowe i już znormalizowane były porównywalne. Tryb surowy zostawia
 * opublikowane procenty. Średnie zaokrąglamy do 0,1 pkt proc.
 *
 * Data średniej to ważona średnia dat publikacji sondaży użytych w obliczeniu.
 */

export const POLL_WINDOW_DAYS = 30;
export const POLL_MIN_COUNT = 4;
export const POLL_MAX_COUNT = 12;
export const POLL_HALF_LIFE_DAYS = 14;
export const POLL_SAMPLE_REFERENCE = 1000;
export const RECENT_POLLS_LIMIT = 5;
export const LAST_POLLS_UPDATE = "2026-12-21";

export type PollMethod = "CATI" | "CAWI" | "mix";
export type PollNormalizationMode = "normalized" | "raw";

export interface PollAverageOptions {
  /** Domyślnie `normalized`: udziały zdecydowanych wyborców skalowane do 100%. */
  mode?: PollNormalizationMode;
  /**
   * Gdy podane, średnia obejmuje wyłącznie te kompletne sondaże.
   * Pusta tablica oznacza brak badań do policzenia.
   */
  pollIds?: readonly string[] | null;
}

export interface Poll {
  id: string;
  /** Ośrodek badawczy. */
  institute: string | null;
  /** Zleceniodawca. */
  commissioner: string | null;
  /** Zamawiający (opcjonalne pole / alias zleceniodawcy). */
  client?: string | null | undefined;
  /** Początek badania, YYYY-MM-DD. */
  fieldworkFrom: string | null;
  /** Koniec badania, YYYY-MM-DD. */
  fieldworkTo: string | null;
  /** Data publikacji, YYYY-MM-DD. */
  publishedAt: string | null;
  /** Liczebność próby. */
  sampleSize: number | null;
  method: PollMethod | null;
  /** Pełniejszy opis metody, gdy skrót `method` nie wystarcza (np. udział CATI i CAWI). */
  methodDetail?: string | null | undefined;
  /** Tytuł i numer publikacji źródłowej, np. „CBOS Flash nr 35/2026”. */
  publicationTitle?: string | null | undefined;
  /** Poparcie partii w procentach. Klucze jak w `src/data/parties.ts`. */
  results: Record<string, number> | null;
  /**
   * Odsetek niezdecydowanych respondentów (np. „Trudno powiedzieć”), gdy ośrodek
   * podał go wprost. Nie wchodzi do `results` ani do `inne`.
   */
  undecided?: number | null | undefined;
  /** Deklarowana frekwencja w procentach, gdy ośrodek ją opublikował. */
  turnout?: number | null | undefined;
  /** Link do pierwotnej publikacji. */
  sourceUrl: string | null;
}

export interface SilencePeriod {
  /** Krótka nazwa, np. „Wybory do Sejmu”. */
  label: string;
  /** Początek ciszy, ISO 8601. */
  from: string;
  /** Koniec ciszy, ISO 8601. */
  until: string;
}

export interface PollAverage {
  /** Data średniej (ważona data publikacji), YYYY-MM-DD. */
  asOfDate: string;
  /** Moment, względem którego liczono średnią. */
  referenceIso: string;
  results: Record<string, number>;
  /**
   * Przybliżony przedział 95% w punktach procentowych.
   * Null, gdy któregoś sondażu użytego dla tej partii nie da się przeliczyć (brak próby).
   */
  margins: Record<string, number | null>;
  polls: Poll[];
  /** True, gdy okno 30 dni nie wystarczyło i dociągnięto starsze badania. */
  extendedBeyondWindow: boolean;
  silence: SilencePeriod | null;
}

const dayField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const KNOWN_RESULT_KEYS = [
  "ko",
  "pis",
  "konf",
  "kkp",
  "nl",
  "razem",
  "rp",
  "psl",
  "pl2050",
  "td",
  "inne",
] as const;

/** Historyczne komitety obecne wyłącznie w starszych sondażach (poza aktywnym symulatorem). */
export const HISTORICAL_PARTY_META: Record<string, { name: string; short: string; color: string }> =
  {
    td: {
      name: "Trzecia Droga (PSL + Polska 2050)",
      short: "TD",
      color: "#65A30D",
    },
  };

export function pollPartyMeta(partyId: string): { name: string; short: string; color: string } {
  const active = PARTIES.find((party) => party.id === partyId);
  if (active) return { name: active.name, short: active.short, color: active.color };
  const hist = HISTORICAL_PARTY_META[partyId];
  if (hist) return hist;
  return { name: partyId, short: partyId, color: "#94A3B8" };
}

/** Kolor serii na wykresach — zwiększa kontrast ciemnych barw (Konf, PiS) w trybie ciemnym. */
export function chartPartyColor(partyId: string, dark: boolean): string {
  if (dark) {
    if (partyId === "konf") return "#94A3B8";
    if (partyId === "pis") return "#3B82F6";
  } else {
    if (partyId === "konf") return "#1E293B";
  }
  return pollPartyMeta(partyId).color;
}

/** Zwraca ostatnią datę publikacji sondażu zawierającego daną partię (do ucinania historycznych serii, np. TD). */
export function lastTrackedDateForParty(polls: Poll[], partyId: string): string | null {
  let latest: string | null = null;
  for (const poll of polls) {
    if (!poll.publishedAt || poll.results?.[partyId] == null) continue;
    if (!latest || poll.publishedAt > latest) latest = poll.publishedAt;
  }
  return latest;
}

export type PollTrendChartRow = Record<string, string | number | [number, number] | null>;

/**
 * Buduje punkty do wykresu trendów:
 * - kropka pojedynczego badania (`row[pid]`)
 * - średnia ważona krocząca z okna `windowDays` dni (`row["avg_" + pid]`)
 * - zakres [min, max] z sondaży w oknie (`row["range_" + pid]`)
 * Historyczne komitety (np. `td`) są ucinane na ostatnim badaniu, które je zawiera.
 */
export function buildPollTrendSeries(
  polls: Poll[],
  partyIds: readonly string[],
  options: { windowDays?: number; mode?: PollNormalizationMode; now?: Date } = {},
): PollTrendChartRow[] {
  const windowDays = options.windowDays ?? 28;
  const mode = options.mode ?? "normalized";
  const now = options.now ?? new Date();
  const chrono = [...polls]
    .filter((p) => p.publishedAt && p.results && Object.keys(p.results).length > 0)
    .sort((a, b) => (a.publishedAt ?? "").localeCompare(b.publishedAt ?? ""));

  const lastTracked: Record<string, string | null> = {};
  for (const histId of Object.keys(HISTORICAL_PARTY_META)) {
    lastTracked[histId] = lastTrackedDateForParty(chrono, histId);
  }

  return chrono.map((poll) => {
    const pub = poll.publishedAt!;
    const dt = parseDay(pub)!;
    const fromIso = new Date(dt.getTime() - windowDays * MS_DAY).toISOString().slice(0, 10);
    const inWindow = chrono.filter((p) => {
      const pd = p.publishedAt ?? "";
      return pd >= fromIso && pd <= pub;
    });
    const avgObj = computePollAverageForPeriod(
      { fromDay: fromIso, toDay: pub, weighted: true, mode },
      inWindow,
      now,
    );
    const scaledPoll = resultsForAverage(poll, mode);

    const row: PollTrendChartRow = {
      id: poll.id,
      date: pub,
      institute: poll.institute ?? "",
      sampleSize: poll.sampleSize ?? null,
    };

    for (const pid of partyIds) {
      const cutoff = lastTracked[pid];
      if (cutoff && pub > cutoff) {
        row[pid] = null;
        row[`avg_${pid}`] = null;
        row[`range_${pid}`] = null;
        continue;
      }
      const ownVal = scaledPoll[pid];
      row[pid] = ownVal != null ? Math.round(ownVal * 10) / 10 : null;

      const vals: number[] = [];
      for (const wp of inWindow) {
        const v = resultsForAverage(wp, mode)[pid];
        if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
      }
      if (vals.length > 0) {
        const minV = Math.round(Math.min(...vals) * 10) / 10;
        const maxV = Math.round(Math.max(...vals) * 10) / 10;
        row[`range_${pid}`] = [minV, maxV];
        row[`avg_${pid}`] = avgObj?.results[pid] ?? null;
      } else {
        row[`range_${pid}`] = null;
        row[`avg_${pid}`] = null;
      }
    }
    return row;
  });
}

export const pollSchema = z.object({
  id: z.string().min(1),
  institute: z.string().min(1).nullable(),
  commissioner: z.string().min(1).nullable().optional(),
  client: z.string().min(1).nullable().optional(),
  fieldworkFrom: dayField.nullable(),
  fieldworkTo: dayField.nullable(),
  publishedAt: dayField.nullable(),
  sampleSize: z.number().int().positive().nullable(),
  method: z.enum(["CATI", "CAWI", "mix"]).nullable(),
  methodDetail: z.string().min(1).nullable().optional(),
  publicationTitle: z.string().min(1).nullable().optional(),
  results: z.record(z.string(), z.number().min(0).max(100)).nullable(),
  undecided: z.number().min(0).max(100).nullable().optional(),
  turnout: z.number().min(0).max(100).nullable().optional(),
  sourceUrl: z.string().url().nullable(),
});

/** Odrzuca zbiór, który nie trzyma schematu, ma zdublowane id albo nieznaną partię. */
export function parsePollDataset(data: unknown): Poll[] {
  const parsed = z.array(pollSchema).parse(data);
  const ids = new Set<string>();
  for (const poll of parsed) {
    if (ids.has(poll.id)) throw new Error(`Powtórzone id sondażu: ${poll.id}`);
    ids.add(poll.id);
    for (const partyId of Object.keys(poll.results ?? {})) {
      if (!KNOWN_RESULT_KEYS.includes(partyId as (typeof KNOWN_RESULT_KEYS)[number])) {
        throw new Error(`Nieznana partia „${partyId}” w sondażu ${poll.id}`);
      }
    }
  }
  return parsed.map((item) => ({
    ...item,
    commissioner: item.commissioner ?? item.client ?? null,
    undecided: item.undecided ?? undefined,
    turnout: item.turnout ?? undefined,
  }));
}

const MS_DAY = 86_400_000;

export const POLLS: Poll[] = parsePollDataset(pollsJson);
export const SILENCE_PERIODS: SilencePeriod[] = electionSilenceJson as SilencePeriod[];

export interface RuntimePollsState {
  polls: Poll[];
  lastPollsUpdate: string;
}

let runtimePollsState: RuntimePollsState = {
  polls: POLLS,
  lastPollsUpdate: LAST_POLLS_UPDATE,
};
const pollsListeners = new Set<() => void>();

export function getActivePolls(): Poll[] {
  return runtimePollsState.polls;
}

export function getLastPollsUpdate(): string {
  return runtimePollsState.lastPollsUpdate;
}

export function setRuntimePollsState(
  polls: Poll[],
  lastPollsUpdate?: string | null,
  silent = false,
): void {
  const nextPolls = parsePollDataset(polls);
  const nextDate =
    lastPollsUpdate && /^\d{4}-\d{2}-\d{2}$/.test(lastPollsUpdate)
      ? lastPollsUpdate
      : runtimePollsState.lastPollsUpdate;
  runtimePollsState = {
    polls: nextPolls,
    lastPollsUpdate: nextDate,
  };
  cachedBaselines = null;
  if (!silent) {
    for (const listener of pollsListeners) listener();
  }
}

function subscribePollsState(listener: () => void) {
  pollsListeners.add(listener);
  return () => pollsListeners.delete(listener);
}

export function usePollsState(): RuntimePollsState {
  return useSyncExternalStore(
    subscribePollsState,
    () => runtimePollsState,
    () => runtimePollsState,
  );
}

export function parseDay(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function activeSilence(
  now: Date,
  periods: SilencePeriod[] = SILENCE_PERIODS,
): SilencePeriod | null {
  for (const period of periods) {
    const from = new Date(period.from);
    const until = new Date(period.until);
    if (Number.isNaN(from.getTime()) || Number.isNaN(until.getTime())) continue;
    if (now.getTime() >= from.getTime() && now.getTime() < until.getTime()) return period;
  }
  return null;
}

/** Data odniesienia: w ciszy wyborczej nie sięgamy poza jej początek. */
export function referenceDate(now: Date, periods: SilencePeriod[] = SILENCE_PERIODS): Date {
  const silence = activeSilence(now, periods);
  if (!silence) return now;
  const from = new Date(silence.from);
  return Number.isNaN(from.getTime()) ? now : from;
}

function freshness(published: Date, asOf: Date): number {
  const ageDays = Math.max(0, (asOf.getTime() - published.getTime()) / MS_DAY);
  return 2 ** (-ageDays / POLL_HALF_LIFE_DAYS);
}

function sampleWeight(sampleSize: number | null): number {
  if (sampleSize == null || !Number.isFinite(sampleSize) || sampleSize <= 0) return 1;
  return sampleSize / POLL_SAMPLE_REFERENCE;
}

export function isPollComplete(poll: Poll): boolean {
  return (
    parseDay(poll.publishedAt) != null &&
    poll.results != null &&
    Object.keys(poll.results).length > 0
  );
}

export function pollsVisibleAt(
  now: Date,
  polls: Poll[] = getActivePolls(),
  periods: SilencePeriod[] = SILENCE_PERIODS,
): Poll[] {
  const asOf = referenceDate(now, periods);
  return polls.filter((poll) => {
    const published = parseDay(poll.publishedAt);
    if (!published) return true;
    return published.getTime() <= asOf.getTime();
  });
}

export function decidedShareSum(results: Record<string, number> | null | undefined): number {
  if (!results) return 0;
  return Object.values(results).reduce(
    (sum, value) => sum + (typeof value === "number" && Number.isFinite(value) ? value : 0),
    0,
  );
}

/** Udziały używane w średniej. Tryb znormalizowany skaluje zgłoszone partie do 100%. */
export function resultsForAverage(
  poll: Poll,
  mode: PollNormalizationMode = "normalized",
): Record<string, number> {
  const clean: Record<string, number> = {};
  for (const [partyId, value] of Object.entries(poll.results ?? {})) {
    if (typeof value === "number" && Number.isFinite(value)) clean[partyId] = value;
  }
  if (mode === "raw") return clean;
  const sum = decidedShareSum(clean);
  if (sum <= 0) return clean;
  const scaled: Record<string, number> = {};
  for (const [partyId, value] of Object.entries(clean)) {
    scaled[partyId] = (value / sum) * 100;
  }
  return scaled;
}

/**
 * Niezdecydowani do pokazania przy sondażu.
 * `explicit` oznacza pole `undecided` z publikacji; inaczej to reszta do 100%.
 */
export function undecidedDisplay(poll: Poll): { percent: number; explicit: boolean } | null {
  if (typeof poll.undecided === "number" && Number.isFinite(poll.undecided)) {
    return { percent: poll.undecided, explicit: true };
  }
  const remainder = Math.round((100 - decidedShareSum(poll.results)) * 10) / 10;
  if (remainder > 0.05) return { percent: remainder, explicit: false };
  return null;
}

function aggregateWeightedResults(
  used: Poll[],
  weights: Map<string, number>,
  mode: PollNormalizationMode,
): { results: Record<string, number>; margins: Record<string, number | null> } {
  const partyWeight = new Map<string, number>();
  const partySum = new Map<string, number>();
  const partyVariance = new Map<string, number>();
  const partyMarginBlocked = new Set<string>();
  for (const poll of used) {
    const weight = weights.get(poll.id) ?? 0;
    const shares = resultsForAverage(poll, mode);
    for (const [partyId, value] of Object.entries(shares)) {
      partyWeight.set(partyId, (partyWeight.get(partyId) ?? 0) + weight);
      partySum.set(partyId, (partySum.get(partyId) ?? 0) + value * weight);
      const sample = poll.sampleSize;
      if (sample == null || sample <= 0) {
        partyMarginBlocked.add(partyId);
        continue;
      }
      const variance = (value * (100 - value)) / sample;
      partyVariance.set(partyId, (partyVariance.get(partyId) ?? 0) + weight * weight * variance);
    }
  }

  const results: Record<string, number> = {};
  const margins: Record<string, number | null> = {};
  for (const [partyId, weight] of partyWeight) {
    if (weight <= 0) continue;
    results[partyId] = Math.round(((partySum.get(partyId) ?? 0) / weight) * 10) / 10;
    if (partyMarginBlocked.has(partyId)) {
      margins[partyId] = null;
      continue;
    }
    const variance = partyVariance.get(partyId) ?? 0;
    margins[partyId] = Math.round(((1.96 * Math.sqrt(variance)) / weight) * 10) / 10;
  }
  return { results, margins };
}

export function computePollAverage(
  now: Date,
  polls: Poll[] = getActivePolls(),
  periods: SilencePeriod[] = SILENCE_PERIODS,
  options: PollAverageOptions = {},
): PollAverage | null {
  const asOf = referenceDate(now, periods);
  const silence = activeSilence(now, periods);
  const eligible = polls
    .filter(isPollComplete)
    .filter((poll) => {
      const published = parseDay(poll.publishedAt);
      return published != null && published.getTime() <= asOf.getTime();
    })
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

  if (eligible.length === 0) return null;

  const mode = options.mode ?? "normalized";
  let used: Poll[];
  let extendedBeyondWindow = false;
  if (options.pollIds) {
    const allowed = new Set(options.pollIds);
    used = eligible.filter((poll) => allowed.has(poll.id));
    if (used.length === 0) return null;
  } else {
    const inWindow = eligible.filter((poll) => {
      const published = parseDay(poll.publishedAt)!;
      return asOf.getTime() - published.getTime() <= POLL_WINDOW_DAYS * MS_DAY;
    });

    used = inWindow.slice(0, POLL_MAX_COUNT);
    if (used.length < POLL_MIN_COUNT) {
      used = eligible.slice(0, Math.min(POLL_MAX_COUNT, Math.max(POLL_MIN_COUNT, used.length)));
      extendedBeyondWindow = used.some((poll) => !inWindow.includes(poll));
    }
  }

  const weights = new Map<string, number>();
  for (const poll of used) {
    const published = parseDay(poll.publishedAt)!;
    weights.set(poll.id, freshness(published, asOf) * sampleWeight(poll.sampleSize));
  }

  const { results, margins } = aggregateWeightedResults(used, weights, mode);

  let dateWeight = 0;
  let dateSum = 0;
  for (const poll of used) {
    const published = parseDay(poll.publishedAt)!;
    const weight = weights.get(poll.id) ?? 0;
    dateWeight += weight;
    dateSum += published.getTime() * weight;
  }
  const asOfDate = new Date(dateWeight > 0 ? dateSum / dateWeight : asOf.getTime())
    .toISOString()
    .slice(0, 10);

  return {
    asOfDate,
    referenceIso: asOf.toISOString(),
    results,
    margins,
    polls: used,
    extendedBeyondWindow,
    silence,
  };
}

export function recentPolls(
  now: Date,
  polls: Poll[] = getActivePolls(),
  periods: SilencePeriod[] = SILENCE_PERIODS,
): Poll[] {
  return pollsVisibleAt(now, polls, periods)
    .filter((poll) => poll.results != null && Object.keys(poll.results).length > 0)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, RECENT_POLLS_LIMIT);
}

export interface PeriodAverageOptions {
  fromDay: string;
  toDay: string;
  weighted?: boolean;
  institutes?: string[];
  methods?: string[];
  mode?: PollNormalizationMode;
  pollIds?: readonly string[] | null;
}

export interface PeriodPollAverage extends PollAverage {
  weightsByPollId: Record<string, number>;
  weightShareByPollId: Record<string, number>;
}

/**
 * Liczy średnią SejmSim dla dowolnego przedziału [fromDay, toDay] (po dacie publikacji),
 * z opcją ważenia (świeżość względem toDay × próba) lub średniej prostej.
 */
export function computePollAverageForPeriod(
  options: PeriodAverageOptions,
  polls: Poll[] = getActivePolls(),
  now = new Date(),
  periods: SilencePeriod[] = SILENCE_PERIODS,
): PeriodPollAverage | null {
  const {
    fromDay,
    toDay,
    weighted = true,
    institutes,
    methods,
    mode = "normalized",
    pollIds,
  } = options;
  const maxAllowed = referenceDate(now, periods);
  const toDateParsed = parseDay(toDay);
  const asOf =
    toDateParsed && toDateParsed.getTime() < maxAllowed.getTime() ? toDateParsed : maxAllowed;
  const fromDateParsed = parseDay(fromDay);
  const silence = activeSilence(now, periods);

  const used = polls
    .filter(isPollComplete)
    .filter((poll) => {
      const pub = parseDay(poll.publishedAt);
      if (!pub || pub.getTime() > asOf.getTime()) return false;
      if (fromDateParsed && pub.getTime() < fromDateParsed.getTime()) return false;
      if (institutes && institutes.length > 0) {
        const inst = poll.institute ?? "";
        if (!institutes.includes(inst)) return false;
      }
      if (methods && methods.length > 0) {
        const m = poll.method ?? "unknown";
        if (!methods.includes(m)) return false;
      }
      if (pollIds && !pollIds.includes(poll.id)) return false;
      return true;
    })
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

  if (used.length === 0) return null;

  const weights = new Map<string, number>();
  let totalWeight = 0;
  for (const poll of used) {
    const published = parseDay(poll.publishedAt)!;
    const wt = weighted ? freshness(published, asOf) * sampleWeight(poll.sampleSize) : 1;
    weights.set(poll.id, wt);
    totalWeight += wt;
  }

  const { results, margins } = aggregateWeightedResults(used, weights, mode);

  let dateWeight = 0;
  let dateSum = 0;
  for (const poll of used) {
    const published = parseDay(poll.publishedAt)!;
    const weight = weights.get(poll.id) ?? 0;
    dateWeight += weight;
    dateSum += published.getTime() * weight;
  }
  const asOfDate = new Date(dateWeight > 0 ? dateSum / dateWeight : asOf.getTime())
    .toISOString()
    .slice(0, 10);

  const weightsByPollId: Record<string, number> = {};
  const weightShareByPollId: Record<string, number> = {};
  for (const poll of used) {
    const wt = weights.get(poll.id) ?? 0;
    weightsByPollId[poll.id] = wt;
    weightShareByPollId[poll.id] = totalWeight > 0 ? (wt / totalWeight) * 100 : 0;
  }

  return {
    asOfDate,
    referenceIso: asOf.toISOString(),
    results,
    margins,
    polls: used,
    extendedBeyondWindow: false,
    silence,
    weightsByPollId,
    weightShareByPollId,
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Rozkłada krajową średnią na istniejący profil okręgowy, zachowując proporcje wewnątrz okręgu. */
export function scaleDistrictsToNational(
  national: Record<string, number> | null,
): Record<number, Record<string, number>> {
  const baselines: Record<number, Record<string, number>> = {};
  if (!national || Object.keys(national).length === 0) {
    for (const district of DISTRICTS) baselines[district.id] = { ...district.base };
    return baselines;
  }

  const electorate = DISTRICTS.reduce((sum, district) => sum + district.electorate, 0);
  const current: Record<string, number> = {};
  for (const district of DISTRICTS) {
    for (const [partyId, share] of Object.entries(district.base)) {
      current[partyId] = (current[partyId] ?? 0) + share * district.electorate;
    }
  }
  for (const partyId of Object.keys(current)) {
    current[partyId] = electorate > 0 ? (current[partyId] ?? 0) / electorate : 0;
  }

  for (const district of DISTRICTS) {
    const raw: Record<string, number> = {};
    const partyIds = new Set([...Object.keys(district.base), ...Object.keys(national)]);
    for (const partyId of partyIds) {
      if (partyId in HISTORICAL_PARTY_META) continue;
      const target = national[partyId] ?? 0;
      const base = district.base[partyId] ?? 0;
      const country = current[partyId] ?? 0;
      raw[partyId] = country > 0.05 ? base * (target / country) : target;
    }
    const sum = Object.values(raw).reduce((total, value) => total + value, 0);
    const next: Record<string, number> = {};
    if (sum <= 0) {
      baselines[district.id] = { ...district.base };
      continue;
    }
    const entries = Object.entries(raw).filter(([, value]) => value > 0);
    let used = 0;
    entries.forEach(([partyId, value], index) => {
      if (index === entries.length - 1) {
        next[partyId] = round1(Math.max(0, 100 - used));
      } else {
        const rounded = round1((value / sum) * 100);
        next[partyId] = rounded;
        used += rounded;
      }
    });
    baselines[district.id] = next;
  }
  return baselines;
}

let cachedBaselines: Record<number, Record<string, number>> | null = null;

export function baselineSharesFor(districtId: number, now = new Date()): Record<string, number> {
  if (!cachedBaselines) {
    cachedBaselines = scaleDistrictsToNational(computePollAverage(now)?.results ?? null);
  }
  return { ...(cachedBaselines[districtId] ?? {}) };
}

export function currentPollAverage(now = new Date()): PollAverage | null {
  return computePollAverage(now);
}

export interface PollAverageTrendPoint {
  /** Dzień, względem którego policzono średnią (data publikacji). */
  date: string;
  results: Record<string, number>;
  pollCount: number;
}

/** Średnia SejmSim na każdą datę publikacji, z uwzględnieniem trybu i doboru sondaży. */
export function computePollAverageTrend(
  now: Date,
  polls: Poll[] = getActivePolls(),
  periods: SilencePeriod[] = SILENCE_PERIODS,
  options: PollAverageOptions = {},
): PollAverageTrendPoint[] {
  const asOf = referenceDate(now, periods);
  const dates = [
    ...new Set(
      polls
        .filter(isPollComplete)
        .filter((poll) => {
          const published = parseDay(poll.publishedAt);
          if (!published || published.getTime() > asOf.getTime()) return false;
          if (options.pollIds && !options.pollIds.includes(poll.id)) return false;
          return true;
        })
        .map((poll) => poll.publishedAt!),
    ),
  ].sort();

  const lastTracked: Record<string, string | null> = {};
  for (const histId of Object.keys(HISTORICAL_PARTY_META)) {
    lastTracked[histId] = lastTrackedDateForParty(polls, histId);
  }

  const points: PollAverageTrendPoint[] = [];
  for (const date of dates) {
    const at = parseDay(date);
    if (!at) continue;
    const average = computePollAverage(at, polls, periods, options);
    if (!average) continue;
    const cleanResults: Record<string, number> = { ...average.results };
    for (const [histId, cutoff] of Object.entries(lastTracked)) {
      if (cutoff && date > cutoff) {
        delete cleanResults[histId];
      }
    }
    points.push({
      date,
      results: cleanResults,
      pollCount: average.polls.length,
    });
  }
  return points;
}

const MONTHS_PL = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

/** Przybliżony błąd 95% jednej proporcji przy losowaniu prostym, w punktach procentowych. */
export function proportionMargin(percent: number, sampleSize: number | null): number | null {
  if (sampleSize == null || sampleSize <= 0 || !Number.isFinite(percent)) return null;
  const share = Math.min(100, Math.max(0, percent)) / 100;
  const standardError = Math.sqrt((share * (1 - share)) / sampleSize) * 100;
  return Math.round(1.96 * standardError * 10) / 10;
}

export function electoralThreshold(partyId: string): number | null {
  return PARTIES.find((party) => party.id === partyId)?.threshold ?? null;
}

export function formatPolishDate(isoDay: string | null): string {
  const date = parseDay(isoDay);
  if (!date || !isoDay) return "brak daty";
  const [, month, day] = isoDay.split("-");
  const monthName = MONTHS_PL[Number(month) - 1];
  if (!monthName || !day) return isoDay;
  return `${Number(day)} ${monthName} ${isoDay.slice(0, 4)}`;
}
