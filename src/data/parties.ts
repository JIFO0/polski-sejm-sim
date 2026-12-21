export type ThresholdKind = 5 | 8 | 0;

export interface Party {
  id: string;
  name: string;
  short: string;
  color: string;
  logo?: string;
  /** Domyślny próg wyborczy w procentach głosów w skali kraju. */
  threshold: ThresholdKind;
  /**
   * Wrażliwość na frekwencję. Dodatnia = partia zyskuje przy wysokiej
   * frekwencji (elektorat młodszy, miejski, mniej zdyscyplinowany).
   */
  turnoutSensitivity: number;
  blocHint?: "opozycja" | "koalicja" | "prawica" | "lewica";
}

export const PARTIES: Party[] = [
  {
    id: "ko",
    name: "Koalicja Obywatelska",
    short: "KO",
    color: "#F26722",
    logo: "/logos/ko.svg",
    threshold: 8,
    turnoutSensitivity: 0,
    blocHint: "koalicja",
  },
  {
    id: "pis",
    name: "Prawo i Sprawiedliwość",
    short: "PiS",
    color: "#14357F",
    logo: "/logos/pis.jpg",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "prawica",
  },
  {
    id: "konf",
    name: "Konfederacja",
    short: "Konf",
    color: "#111B3B",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "prawica",
  },
  {
    id: "kkp",
    name: "Konfederacja Korony Polskiej",
    short: "KKP",
    color: "#8C2F39",
    logo: "/logos/kkp.png",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "prawica",
  },
  {
    id: "nl",
    name: "Lewica",
    short: "Lewica",
    color: "#D0021B",
    logo: "/logos/nl.svg",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "lewica",
  },
  {
    id: "razem",
    name: "Razem",
    short: "Razem",
    color: "#A4247A",
    logo: "/logos/razem.svg",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "lewica",
  },
  {
    id: "rp",
    name: "Rozwój Plus",
    short: "R+",
    color: "#0F9BA8",
    logo: "/logos/rp.svg",
    threshold: 5,
    turnoutSensitivity: 0,
  },
  {
    id: "psl",
    name: "Polskie Stronnictwo Ludowe",
    short: "PSL",
    color: "#2E7D32",
    logo: "/logos/psl.svg",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "koalicja",
  },
  {
    id: "pl2050",
    name: "Polska 2050",
    short: "PL2050",
    color: "#E0AC12",
    logo: "/logos/pl2050.svg",
    threshold: 5,
    turnoutSensitivity: 0,
    blocHint: "koalicja",
  },
  {
    id: "inne",
    name: "Pozostałe komitety",
    short: "Inne",
    color: "#94A3B8",
    threshold: 5,
    turnoutSensitivity: 0,
  },
];

export const PARTY_MAP: Record<string, Party> = Object.fromEntries(
  PARTIES.map((p) => [p.id, p]),
);

export const PARTY_COLORS = PARTIES.filter((p) => p.id !== "inne").map((p) => p.color);

/* ---------- Własne partie i wspólne listy (rejestr dynamiczny) ---------- */

export interface CustomPartyDef {
  id: string;
  name: string;
  short: string;
  color: string;
}

export interface SuggestedPartyDef extends CustomPartyDef {
  logo: string;
  threshold: ThresholdKind;
  /** Okręg startowy dla ugrupowań regionalnych (np. 21 = Opole). */
  defaultDistrictId?: number;
  /** Domyślna liczba mandatów do przydzielenia w momencie dodania. */
  defaultSeats?: number;
  /** Krótka etykieta wyświetlana przy sugerowanej partii. */
  note?: string;
}

export const SUGGESTED_CUSTOM_PARTIES: SuggestedPartyDef[] = [
  {
    id: "cp-centrum",
    name: "Unia Centrum",
    short: "Centrum",
    color: "#0052CC",
    logo: "/logos/centrum.png",
    threshold: 5,
  },
  {
    id: "cp-mn",
    name: "Mniejszość Niemiecka",
    short: "MN",
    color: "#5F7487",
    logo: "/logos/mn.png",
    threshold: 0,
    defaultDistrictId: 21,
    defaultSeats: 1,
    note: "0% progu · 1 mandat",
  },
  {
    id: "cp-nowa",
    name: "Nowa Polska",
    short: "NOWA",
    color: "#003494",
    logo: "/logos/nowa-polska.svg",
    threshold: 5,
  },
  {
    id: "cp-bs",
    name: "Bezpartyjni Samorządowcy",
    short: "BS",
    color: "#D61F26",
    logo: "/logos/bs.png",
    threshold: 5,
  },
  {
    id: "cp-pjj",
    name: "Polska Jest Jedna",
    short: "PJJ",
    color: "#005EA8",
    logo: "/logos/pjj.png",
    threshold: 5,
  },
  {
    id: "cp-zieloni",
    name: "Zieloni",
    short: "Zieloni",
    color: "#006B54",
    logo: "/logos/zieloni.svg",
    threshold: 5,
  },
  {
    id: "cp-kukiz",
    name: "Kukiz'15",
    short: "Kukiz'15",
    color: "#E32627",
    logo: "/logos/kukiz15.svg",
    threshold: 5,
  },
  {
    id: "cp-ras",
    name: "Ruch Autonomii Śląska",
    short: "RAŚ",
    color: "#144172",
    logo: "/logos/ras.svg",
    threshold: 5,
  },
  {
    id: "cp-knp",
    name: "Kongres Nowej Prawicy",
    short: "KNP",
    color: "#38ABE2",
    logo: "/logos/knp.svg",
    threshold: 5,
  },
  {
    id: "cp-upr",
    name: "Unia Polityki Realnej",
    short: "UPR",
    color: "#0075BF",
    logo: "/logos/upr.svg",
    threshold: 5,
  },
];

export const SUGGESTED_PARTY_MAP: Record<string, SuggestedPartyDef> = Object.fromEntries(
  SUGGESTED_CUSTOM_PARTIES.map((p) => [p.id, p]),
);

export interface MergerDef extends CustomPartyDef {
  members: string[];
  /** Procent sumy poparcia członków zachowany przez wspólną listę (0–100). */
  retention: number;
  /** Zapisane poparcie członków w okręgach w chwili utworzenia listy (do podziału przy usunięciu). */
  memberShares?: Record<number, Record<string, number>>;
}

const BUILTIN = PARTIES.slice();
const LOGO_KEY = "sejmsim.custom-logos.v1";

/** id partii składowej → id wspólnej listy, w której aktualnie jest. */
export const MERGED_INTO: Record<string, string> = {};
/** Id aktualnych wspólnych list. */
export const MERGER_IDS = new Set<string>();

export function readCustomLogos(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(LOGO_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function writeCustomLogo(id: string, dataUrl: string | null) {
  const all = readCustomLogos();
  if (dataUrl) all[id] = dataUrl;
  else delete all[id];
  try {
    window.localStorage.setItem(LOGO_KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

/** Synchronizuje globalny rejestr partii z własnymi partiami i listami scenariusza. */
export function syncCustomEntities(custom: CustomPartyDef[] = [], mergers: MergerDef[] = []) {
  for (const k of Object.keys(PARTY_MAP)) delete PARTY_MAP[k];
  for (const k of Object.keys(MERGED_INTO)) delete MERGED_INTO[k];
  MERGER_IDS.clear();
  const logos = readCustomLogos();
  const inne = BUILTIN[BUILTIN.length - 1]!; // „Inne” zawsze na końcu
  PARTIES.splice(0, PARTIES.length, ...BUILTIN.slice(0, -1));
  for (const c of custom) {
    const preset = SUGGESTED_PARTY_MAP[c.id];
    const logo = logos[c.id] ?? preset?.logo;
    PARTIES.push({
      ...c,
      ...(logo ? { logo } : {}),
      threshold: preset?.threshold ?? 5,
      turnoutSensitivity: 0,
    });
  }
  for (const m of mergers) {
    let mergerSens = 0;
    for (const member of m.members) {
      const p = BUILTIN.find((b) => b.id === member);
      mergerSens += p?.turnoutSensitivity ?? 0;
    }
    mergerSens = m.members.length > 0 ? Math.round((mergerSens / m.members.length) * 100) / 100 : 0;
    PARTIES.push({
      id: m.id,
      name: m.name,
      short: m.short,
      color: m.color,
      ...(logos[m.id] ? { logo: logos[m.id] } : {}),
      threshold: 8,
      turnoutSensitivity: mergerSens,
    });
    MERGER_IDS.add(m.id);
    for (const member of m.members) MERGED_INTO[member] = m.id;
  }
  PARTIES.push(inne);
  for (const p of PARTIES) PARTY_MAP[p.id] = p;
}

/** Partie pokazywane w wynikach (bez „Inne” i bez członków wspólnych list). */
export function resultParties() {
  return PARTIES.filter((p) => p.id !== "inne" && !MERGED_INTO[p.id]);
}

/** Partie z własnym poparciem do edycji (bez „Inne” i bez członków wspólnych list — w tym koalicje). */
export function supportParties() {
  return PARTIES.filter((p) => p.id !== "inne" && !MERGED_INTO[p.id]);
}

/** Partie, które można połączyć we wspólną listę (niebędące jeszcze w koalicji ani same koalicją). */
export function mergeableParties() {
  return PARTIES.filter((p) => p.id !== "inne" && !MERGER_IDS.has(p.id) && !MERGED_INTO[p.id]);
}
