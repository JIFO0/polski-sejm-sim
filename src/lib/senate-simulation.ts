import { DISTRICTS } from "@/data/districts";
import { PARTIES, PARTY_MAP } from "@/data/parties";
import {
  SENATE_DISTRICTS,
  SENATE_MAJORITY,
  SENATE_TOTAL_SEATS,
  type SenateDistrict,
} from "@/data/senateDistricts";
import {
  DEFAULT_SENATE_PRESET_ID,
  DEFAULT_TRANSFER_MATRIX,
  SENATE_PACT_PRESETS,
  type SenatePactDef,
} from "@/data/senatePactPresets";

export type SenateMarginTier = "safe" | "likely" | "lean" | "tossup";

export interface SenateScenario {
  version: 1;
  name: string;
  /** Krajowe poparcie bazowe partii (np. średnia sondaży SejmSim). */
  nationalShares: Record<string, number>;
  /** Zdefiniowane pakty senackie (0, 1, 2 lub więcej). */
  pacts: SenatePactDef[];
  /** Opcjonalne nadpisania macierzy przepływów: [odPartii][naKandydata] = 0..100%. */
  transferOverrides?: Record<string, Record<string, number>>;
  /** Ręcznie wybrany komitet wystawiający kandydata paktu: [senateDistrictId][pactId] = partyId. */
  candidateOverrides?: Record<number, Record<string, string>>;
  /** Czy auto-przydział preferuje dotychczasowego senatora (jeśli należy do paktu). */
  respectIncumbency: boolean;
  /** Premia inkumbenta w punktach procentowych (0–5 p.p.). */
  incumbencyBonusPp: number;
  /** Ręczny efekt kandydata w okręgu: [senateDistrictId][entityId] = ±p.p. */
  candidateBonusPp?: Record<number, Record<string, number>>;
  /** Udział kandydata niezależnego / spoilera w okręgu (0–40%). */
  spoilers?: Record<number, number>;
  /** Globalna waga dla głosów z zagranicy w okręgu nr 44 (0 = brak zagranicy, 1 = baza). */
  abroadWeight: number;
  /** Czy używać macierzy transferów (DEFAULT_TRANSFER_MATRIX); false = jednolita lojalność paktu. */
  usePairwiseTransfers: boolean;
}

export interface SenateDistrictResult {
  id: number;
  name: string;
  voivodeship: string;
  sejmDistrictId: number;
  hasAbroad: boolean;
  isSplitCity: boolean;
  /** Udziały bazowe partii przed zawarciem paktów (%). */
  baseShares: Record<string, number>;
  /** Kto reprezentuje dany pakt w tym okręgu: pactId -> partyId. */
  pactCandidates: Record<string, string>;
  /** Wyniki komitetów startujących w JOW (% ważnych głosów). Keys = pactId (dla paktów) lub partyId (dla startujących osobno) lub "spoiler". */
  contestShares: Record<string, number>;
  /** Szacowane głosy absolutne. */
  contestVotes: Record<string, number>;
  /** Id zwycięskiego bytu (pactId lub partyId lub "spoiler"). */
  winnerId: string;
  /** Etykieta zwycięzcy. */
  winnerLabel: string;
  /** Kolor zwycięzcy. */
  winnerColor: string;
  /** Partia macierzysta zwycięskiego kandydata (np. "psl" wewnątrz "pakt-15x"). */
  winnerPartyId: string;
  /** Jeśli zwycięzca należy do paktu — pactId, inaczej null. */
  winnerPactId: string | null;
  winnerShare: number;
  runnerUpId: string | null;
  runnerUpLabel: string | null;
  runnerUpShare: number;
  marginPp: number;
  marginVotes: number;
  tier: SenateMarginTier;
  /** Odsetek wyborców paktowych, którzy zostali w domu (utrata mobilizacji). */
  abstainedPct: number;
  totalVotes: number;
}

export interface SenateSimulationResult {
  districts: SenateDistrictResult[];
  seatsByEntity: Record<string, number>;
  seatsByParty: Record<string, number>;
  seatsByPact: Record<string, number>;
  tossupCount: number;
  leanCount: number;
  likelyCount: number;
  safeCount: number;
  /** Posortowane od najbardziej stykowych. */
  closestDistricts: SenateDistrictResult[];
  entityMeta: Record<string, { name: string; short: string; color: string; isPact: boolean }>;
}

export interface SenateSwingPoint {
  swing: number;
  entityASeats: number;
  entityBSeats: number;
  otherSeats: number;
}

export const SENATE_STORAGE_KEY = "sejmsim.senate.v1";

/** Aktywne partie uwzględniane w symulatorze Senatu (bez "inne" i "td"). */
export const SENATE_ACTIVE_PARTIES = PARTIES.filter((p) => p.id !== "inne").map((p) => p.id);

export const ACTIVE_SEJM_DISTRICT_SHARES = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d.base]),
) as Record<number, Record<string, number>>;

export function createDefaultSenateScenario(
  nationalShares: Record<string, number>,
  presetId: string = DEFAULT_SENATE_PRESET_ID,
): SenateScenario {
  const preset =
    SENATE_PACT_PRESETS.find((p) => p.id === presetId) ?? SENATE_PACT_PRESETS[0]!;
  const cleanShares: Record<string, number> = {};
  for (const pid of SENATE_ACTIVE_PARTIES) {
    cleanShares[pid] = Math.max(0, Number(nationalShares[pid] ?? 0));
  }
  return {
    version: 1,
    name: preset.name,
    nationalShares: cleanShares,
    pacts: preset.pacts.map((p) => ({ ...p, members: [...p.members] })),
    respectIncumbency: true,
    incumbencyBonusPp: 0,
    abroadWeight: 1,
    usePairwiseTransfers: true,
  };
}

/** Wyznacza bazowe udziały partii w każdym ze 100 JOW (PKW 2023 + profil rozłamów z districts.ts). */
export function projectSenateDistrictShares(
  nationalShares: Record<string, number>,
  abroadWeight = 1,
): Record<number, Record<string, number>> {
  const totalEl = SENATE_DISTRICTS.reduce((s, d) => s + Math.max(1, d.electorate2023), 0);
  // Krajowe średnie z bazy 2023 (z okręgów PKW)
  const nat2023: Record<string, number> = { ko: 0, pis: 0, td: 0, nl: 0, konf: 0, inne: 0 };
  for (const d of SENATE_DISTRICTS) {
    const w = Math.max(1, d.electorate2023) / totalEl;
    for (const k of Object.keys(nat2023)) {
      nat2023[k] = (nat2023[k] ?? 0) + (d.sejmShares2023[k] ?? 0) * w;
    }
  }

  // Krajowe udziały bazowe aktywnych partii (sumowane do 100%)
  const cleanNat: Record<string, number> = {};
  let natSum = 0;
  for (const pid of SENATE_ACTIVE_PARTIES) {
    const v = Math.max(0, nationalShares[pid] ?? 0);
    cleanNat[pid] = v;
    natSum += v;
  }
  if (natSum <= 0) {
    // Fallback bezpieczny do PKW 2023
    cleanNat["ko"] = 30.7;
    cleanNat["pis"] = 35.4;
    cleanNat["konf"] = 7.2;
    cleanNat["nl"] = 8.6;
    cleanNat["psl"] = 7.2;
    cleanNat["pl2050"] = 7.2;
    natSum = 96.3;
  }
  for (const pid of Object.keys(cleanNat)) {
    cleanNat[pid] = ((cleanNat[pid] ?? 0) / natSum) * 100;
  }

  // Bieżąca suma "rodzin" do projekcji rozłamów 2023 -> 2026
  const natFamPis = (cleanNat["pis"] ?? 0) + (cleanNat["rp"] ?? 0);
  const natFamKonf = (cleanNat["konf"] ?? 0) + (cleanNat["kkp"] ?? 0);
  const natFamNl = (cleanNat["nl"] ?? 0) + (cleanNat["razem"] ?? 0);
  const natFamTd = (cleanNat["psl"] ?? 0) + (cleanNat["pl2050"] ?? 0);

  const result: Record<number, Record<string, number>> = {};

  for (const d of SENATE_DISTRICTS) {
    const s23 = d.sejmShares2023;
    const sejmBase = ACTIVE_SEJM_DISTRICT_SHARES[d.sejmDistrictId] ?? {};

    // Siła rodzin 2023 w tym konkretnym JOW przeskalowana do sondaży krajowych
    const rawKo = (s23["ko"] ?? 1) * ((cleanNat["ko"] ?? 0) / Math.max(1, nat2023["ko"] ?? 30));
    const rawPisFam =
      (s23["pis"] ?? 1) * (natFamPis / Math.max(1, nat2023["pis"] ?? 35));
    const rawKonfFam =
      (s23["konf"] ?? 1) * (natFamKonf / Math.max(1, nat2023["konf"] ?? 7));
    const rawNlFam = (s23["nl"] ?? 1) * (natFamNl / Math.max(1, nat2023["nl"] ?? 8.5));
    const rawTdFam = (s23["td"] ?? 1) * (natFamTd / Math.max(1, nat2023["td"] ?? 14));

    // Proporcje podziału rodzin (najpierw regionalne z districts.ts, fallback krajowe)
    const splitShare = (a: string, b: string, natA: number, natB: number): number => {
      const ba = sejmBase[a] ?? 0;
      const bb = sejmBase[b] ?? 0;
      if (ba + bb > 0.2) {
        // Wygładzenie 50/50 między regionalnym rozkładem z districts.ts a proporcją krajową
        const regRatio = ba / (ba + bb);
        const natRatio = natA + natB > 0 ? natA / (natA + natB) : 0.5;
        return 0.5 * regRatio + 0.5 * natRatio;
      }
      return natA + natB > 0 ? natA / (natA + natB) : 0.5;
    };

    const pisRatio = splitShare("pis", "rp", cleanNat["pis"] ?? 0, cleanNat["rp"] ?? 0);
    const konfRatio = splitShare("konf", "kkp", cleanNat["konf"] ?? 0, cleanNat["kkp"] ?? 0);
    const nlRatio = splitShare("nl", "razem", cleanNat["nl"] ?? 0, cleanNat["razem"] ?? 0);
    const pslRatio = splitShare("psl", "pl2050", cleanNat["psl"] ?? 0, cleanNat["pl2050"] ?? 0);

    const raw: Record<string, number> = {
      ko: rawKo,
      pis: rawPisFam * pisRatio,
      rp: rawPisFam * (1 - pisRatio),
      konf: rawKonfFam * konfRatio,
      kkp: rawKonfFam * (1 - konfRatio),
      nl: rawNlFam * nlRatio,
      razem: rawNlFam * (1 - nlRatio),
      psl: rawTdFam * pslRatio,
      pl2050: rawTdFam * (1 - pslRatio),
    };

    // Okręg nr 44 zawiera głosy zagranicy i statków — korekta wagi zagranicy (faworyzującej blok proeuropejski/liberalny wg PKW 2023)
    if (d.hasAbroad && abroadWeight !== 1) {
      const clamped = Math.max(0, Math.min(2, abroadWeight));
      const factor = (clamped - 1) * 0.14;
      raw["ko"] = Math.max(0, (raw["ko"] ?? 0) * (1 + factor));
      raw["nl"] = Math.max(0, (raw["nl"] ?? 0) * (1 + factor * 0.8));
      raw["razem"] = Math.max(0, (raw["razem"] ?? 0) * (1 + factor * 0.8));
      raw["pis"] = Math.max(0, (raw["pis"] ?? 0) * (1 - factor * 0.9));
      raw["psl"] = Math.max(0, (raw["psl"] ?? 0) * (1 - factor * 0.4));
    }

    const sum = Object.values(raw).reduce((acc, v) => acc + v, 0);
    const out: Record<string, number> = {};
    if (sum > 0) {
      for (const [k, v] of Object.entries(raw)) {
        out[k] = Math.round(((v / sum) * 100) * 100) / 100;
      }
    }
    result[d.id] = out;
  }

  return result;
}

function getTransferRate(
  fromParty: string,
  toParty: string,
  pact: SenatePactDef,
  scenario: SenateScenario,
): number {
  if (fromParty === toParty) return 1;
  const custom = scenario.transferOverrides?.[fromParty]?.[toParty];
  if (typeof custom === "number" && Number.isFinite(custom)) {
    return Math.max(0, Math.min(100, custom)) / 100;
  }
  if (scenario.usePairwiseTransfers) {
    const def = DEFAULT_TRANSFER_MATRIX[fromParty]?.[toParty];
    if (typeof def === "number") {
      // Skalujemy domyślną macierz względem ustawionej lojalności paktu (86% / 72% jako kotwice)
      const scale = pact.defaultLoyalty / 80;
      return Math.max(0, Math.min(1, (def / 100) * Math.min(1.15, Math.max(0.25, scale))));
    }
  }
  return Math.max(0, Math.min(100, pact.defaultLoyalty)) / 100;
}

function choosePactCandidate(
  district: SenateDistrict,
  pact: SenatePactDef,
  baseShares: Record<string, number>,
  scenario: SenateScenario,
): string {
  const override = scenario.candidateOverrides?.[district.id]?.[pact.id];
  if (override && pact.members.includes(override)) return override;

  if (scenario.respectIncumbency) {
    const wp = district.winner2023.party;
    if (pact.members.includes(wp)) return wp;
    if (wp === "td" && pact.members.includes("psl")) return "psl";
  }

  let best = pact.members[0]!;
  let bestVal = -1;
  for (const m of pact.members) {
    const val = baseShares[m] ?? 0;
    if (val > bestVal) {
      bestVal = val;
      best = m;
    }
  }
  return best;
}

function classifyMargin(marginPp: number): SenateMarginTier {
  if (marginPp >= 10) return "safe";
  if (marginPp >= 5) return "likely";
  if (marginPp >= 2) return "lean";
  return "tossup";
}

export function simulateSenate(scenario: SenateScenario): SenateSimulationResult {
  const projected = projectSenateDistrictShares(scenario.nationalShares, scenario.abroadWeight);
  const partyToPact = new Map<string, SenatePactDef>();
  for (const pact of scenario.pacts) {
    for (const m of pact.members) {
      if (!partyToPact.has(m)) partyToPact.set(m, pact);
    }
  }

  const entityMeta: SenateSimulationResult["entityMeta"] = {};
  for (const p of PARTIES) {
    if (p.id === "inne") continue;
    entityMeta[p.id] = { name: p.name, short: p.short, color: p.color, isPact: false };
  }
  for (const pact of scenario.pacts) {
    entityMeta[pact.id] = { name: pact.name, short: pact.short, color: pact.color, isPact: true };
  }
  entityMeta["spoiler"] = {
    name: "Kandydaci niezależni / spoilerzy",
    short: "Niezal.",
    color: "#64748B",
    isPact: false,
  };

  const seatsByEntity: Record<string, number> = {};
  const seatsByParty: Record<string, number> = {};
  const seatsByPact: Record<string, number> = {};
  let tossupCount = 0;
  let leanCount = 0;
  let likelyCount = 0;
  let safeCount = 0;

  const districtResults: SenateDistrictResult[] = SENATE_DISTRICTS.map((d) => {
    const baseShares = projected[d.id] ?? {};
    const pactCandidates: Record<string, string> = {};
    const rawContest: Record<string, number> = {};
    let abstainedPct = 0;

    // 1. Przypisz kandydatów dla każdego paktu
    for (const pact of scenario.pacts) {
      if (pact.members.length === 0) continue;
      pactCandidates[pact.id] = choosePactCandidate(d, pact, baseShares, scenario);
      rawContest[pact.id] = 0;
    }

    // 2. Rozłóż bazowe poparcie każdej partii na komitety startujące
    for (const pid of SENATE_ACTIVE_PARTIES) {
      const share = baseShares[pid] ?? 0;
      if (share <= 0) continue;
      const pact = partyToPact.get(pid);
      if (pact && pactCandidates[pact.id]) {
        const candParty = pactCandidates[pact.id]!;
        const rate = getTransferRate(pid, candParty, pact, scenario);
        rawContest[pact.id] = (rawContest[pact.id] ?? 0) + share * rate;
        abstainedPct += share * (1 - rate);
      } else {
        rawContest[pid] = (rawContest[pid] ?? 0) + share;
      }
    }

    // 3. Premia inkumbenta
    if (scenario.incumbencyBonusPp > 0) {
      const wp = d.winner2023.party;
      const mappedWp = wp === "td" ? "psl" : wp;
      const pact = partyToPact.get(mappedWp);
      if (pact && rawContest[pact.id] !== undefined) {
        rawContest[pact.id] = (rawContest[pact.id] ?? 0) + scenario.incumbencyBonusPp;
      } else if (rawContest[mappedWp] !== undefined) {
        rawContest[mappedWp] = (rawContest[mappedWp] ?? 0) + scenario.incumbencyBonusPp;
      }
    }

    // 4. Ręczny efekt kandydata
    const bonuses = scenario.candidateBonusPp?.[d.id];
    if (bonuses) {
      for (const [eid, delta] of Object.entries(bonuses)) {
        if (rawContest[eid] !== undefined) {
          rawContest[eid] = Math.max(0, (rawContest[eid] ?? 0) + delta);
        }
      }
    }

    // 5. Opcjonalny kandydat niezależny / spoiler
    const spoilerShare = Math.max(0, Math.min(40, scenario.spoilers?.[d.id] ?? 0));
    const currentSum = Object.values(rawContest).reduce((s, v) => s + v, 0);
    if (spoilerShare > 0 && currentSum > 0) {
      const shrink = (100 - spoilerShare) / currentSum;
      for (const k of Object.keys(rawContest)) {
        rawContest[k] = (rawContest[k] ?? 0) * shrink;
      }
      rawContest["spoiler"] = spoilerShare;
    }

    // 6. Normalizacja do 100% ważnych głosów w okręgu
    const contestSum = Object.values(rawContest).reduce((s, v) => s + v, 0);
    const contestShares: Record<string, number> = {};
    const effectiveTurnout = Math.max(
      25,
      Math.min(98, d.turnout2023 * (1 - abstainedPct / 200)),
    );
    const totalVotes = Math.round((Math.max(1000, d.electorate2023) * effectiveTurnout) / 100);
    const contestVotes: Record<string, number> = {};

    for (const [eid, val] of Object.entries(rawContest)) {
      const pct = contestSum > 0 ? Math.round(((val / contestSum) * 100) * 100) / 100 : 0;
      contestShares[eid] = pct;
      contestVotes[eid] = Math.round((totalVotes * pct) / 100);
    }

    const ranked = Object.entries(contestShares).sort((a, b) => b[1] - a[1]);
    const winnerEntry = ranked[0] ?? ["ko", 0];
    const runnerEntry = ranked[1] ?? null;

    const winnerId = winnerEntry[0];
    const winnerShare = winnerEntry[1];
    const runnerUpId = runnerEntry ? runnerEntry[0] : null;
    const runnerUpShare = runnerEntry ? runnerEntry[1] : 0;
    const marginPp = Math.round((winnerShare - runnerUpShare) * 100) / 100;
    const marginVotes = Math.max(
      0,
      (contestVotes[winnerId] ?? 0) - (runnerUpId ? (contestVotes[runnerUpId] ?? 0) : 0),
    );
    const tier = classifyMargin(marginPp);
    if (tier === "tossup") tossupCount += 1;
    else if (tier === "lean") leanCount += 1;
    else if (tier === "likely") likelyCount += 1;
    else safeCount += 1;

    const pactObj = scenario.pacts.find((p) => p.id === winnerId) ?? null;
    const winnerPartyId = pactObj ? (pactCandidates[pactObj.id] ?? winnerId) : winnerId;
    const winnerMeta = entityMeta[winnerId] ?? {
      name: PARTY_MAP[winnerId]?.name ?? winnerId,
      short: PARTY_MAP[winnerId]?.short ?? winnerId,
      color: PARTY_MAP[winnerId]?.color ?? "#64748B",
      isPact: false,
    };
    const runnerMeta = runnerUpId ? entityMeta[runnerUpId] : null;

    seatsByEntity[winnerId] = (seatsByEntity[winnerId] ?? 0) + 1;
    seatsByParty[winnerPartyId] = (seatsByParty[winnerPartyId] ?? 0) + 1;
    if (pactObj) seatsByPact[pactObj.id] = (seatsByPact[pactObj.id] ?? 0) + 1;

    return {
      id: d.id,
      name: d.name,
      voivodeship: d.voivodeship,
      sejmDistrictId: d.sejmDistrictId,
      hasAbroad: d.hasAbroad,
      isSplitCity: d.isSplitCity,
      baseShares,
      pactCandidates,
      contestShares,
      contestVotes,
      winnerId,
      winnerLabel: winnerMeta.short,
      winnerColor: winnerMeta.color,
      winnerPartyId,
      winnerPactId: pactObj ? pactObj.id : null,
      winnerShare,
      runnerUpId,
      runnerUpLabel: runnerMeta?.short ?? null,
      runnerUpShare,
      marginPp,
      marginVotes,
      tier,
      abstainedPct: Math.round(abstainedPct * 10) / 10,
      totalVotes,
    };
  });

  const closestDistricts = [...districtResults].sort((a, b) => a.marginPp - b.marginPp);

  return {
    districts: districtResults,
    seatsByEntity,
    seatsByParty,
    seatsByPact,
    tossupCount,
    leanCount,
    likelyCount,
    safeCount,
    closestDistricts,
    entityMeta,
  };
}

/** Krzywa wrażliwości na swing: przesuwa poparcie między blokiem A i B od -8 do +8 p.p. */
export function computeSenateSwingCurve(
  scenario: SenateScenario,
  entityAId: string,
  entityBId: string,
): SenateSwingPoint[] {
  const pactA = scenario.pacts.find((p) => p.id === entityAId);
  const pactB = scenario.pacts.find((p) => p.id === entityBId);
  const membersA = pactA ? pactA.members : [entityAId];
  const membersB = pactB ? pactB.members : [entityBId];
  const points: SenateSwingPoint[] = [];

  for (let s = -8; s <= 8; s += 1) {
    const nextShares = { ...scenario.nationalShares };
    const sumA = membersA.reduce((acc, m) => acc + (nextShares[m] ?? 0), 0);
    const sumB = membersB.reduce((acc, m) => acc + (nextShares[m] ?? 0), 0);
    if (sumA > 0 && sumB > 0) {
      for (const m of membersA) {
        nextShares[m] = Math.max(0, (nextShares[m] ?? 0) + s * ((nextShares[m] ?? 0) / sumA));
      }
      for (const m of membersB) {
        nextShares[m] = Math.max(0, (nextShares[m] ?? 0) - s * ((nextShares[m] ?? 0) / sumB));
      }
    }
    const sim = simulateSenate({ ...scenario, nationalShares: nextShares });
    const aSeats = sim.seatsByEntity[entityAId] ?? 0;
    const bSeats = sim.seatsByEntity[entityBId] ?? 0;
    points.push({
      swing: s,
      entityASeats: aSeats,
      entityBSeats: bSeats,
      otherSeats: Math.max(0, SENATE_TOTAL_SEATS - aSeats - bSeats),
    });
  }
  return points;
}

export function encodeSenateToHash(scenario: SenateScenario): string {
  const json = JSON.stringify(scenario);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function decodeSenateFromHash(encoded: string): SenateScenario | null {
  try {
    const b64 = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as SenateScenario;
    if (parsed?.version !== 1 || !Array.isArray(parsed.pacts) || !parsed.nationalShares) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export { SENATE_MAJORITY, SENATE_TOTAL_SEATS };
