export interface SenatePactDef {
  id: string;
  name: string;
  short: string;
  color: string;
  members: string[];
  /** Domyślna lojalność wyborców w obrębie paktu (0–100%). */
  defaultLoyalty: number;
}

export interface SenatePactPreset {
  id: string;
  name: string;
  shortName: string;
  description: string;
  pacts: SenatePactDef[];
  /** Nadpisania macierzy transferu: transferOverrides[odPartii][naKandydataPartii] = 0..100. */
  transferOverrides?: Record<string, Record<string, number>>;
}

export const DEFAULT_TRANSFER_MATRIX: Record<string, Record<string, number>> = {
  // Pakt 15 X: wysokie transfery KO <-> NL/PSL/PL2050, nieco niższe między Razem a PSL
  ko: { nl: 88, psl: 84, pl2050: 88, razem: 78 },
  nl: { ko: 90, psl: 70, pl2050: 78, razem: 88 },
  psl: { ko: 84, nl: 68, pl2050: 88, razem: 58 },
  pl2050: { ko: 88, psl: 88, nl: 76, razem: 68 },
  razem: { nl: 88, ko: 74, pl2050: 66, psl: 54 },
  // Pakt Prawicy: wysokie PiS <-> R+, umiarkowane PiS <-> Konf, niższe z KKP
  pis: { rp: 80, konf: 68, kkp: 56 },
  rp: { pis: 76, konf: 60, kkp: 35, ko: 25 },
  konf: { pis: 60, rp: 58, kkp: 72 },
  kkp: { konf: 74, pis: 58, rp: 32 },
};

export const SENATE_PACT_PRESETS: SenatePactPreset[] = [
  {
    id: "pakt15x-vs-split-right",
    name: "Pakt 15 X vs rozbita prawica",
    shortName: "15 X vs rozbita prawica",
    description:
      "Scenariusz zbliżony do 2023 r.: koalicja 15 października wystawia jednego wspólnego kandydata w każdym JOW, a PiS, Konfederacja, KKP i Rozwój Plus startują osobno.",
    pacts: [
      {
        id: "pakt-15x",
        name: "Pakt Senacki 15 X",
        short: "Pakt 15 X",
        color: "#F26722",
        members: ["ko", "psl", "pl2050", "nl", "razem"],
        defaultLoyalty: 86,
      },
    ],
  },
  {
    id: "bloc-vs-bloc",
    name: "Blok na blok (2 wielkie pakty)",
    shortName: "Blok na blok",
    description:
      "Pełna konsolidacja obu stron sceny politycznej: Pakt 15 X kontra wspólny Pakt Prawicy (PiS, Konfederacja, KKP i Rozwój Plus).",
    pacts: [
      {
        id: "pakt-15x",
        name: "Pakt Senacki 15 X",
        short: "Pakt 15 X",
        color: "#F26722",
        members: ["ko", "psl", "pl2050", "nl", "razem"],
        defaultLoyalty: 86,
      },
      {
        id: "pakt-prawicy",
        name: "Pakt Prawicy",
        short: "Pakt Prawicy",
        color: "#14357F",
        members: ["pis", "konf", "kkp", "rp"],
        defaultLoyalty: 72,
      },
    ],
  },
  {
    id: "pakt15x-vs-pis-rp",
    name: "Pakt 15 X vs PiS + R+ (Konf i KKP osobno)",
    shortName: "15 X vs PiS+R+",
    description:
      "Umiarkowana prawica (PiS i Rozwój Plus) dogaduje się bez Konfederacji i KKP, które wystawiają własnych kandydatów.",
    pacts: [
      {
        id: "pakt-15x",
        name: "Pakt Senacki 15 X",
        short: "Pakt 15 X",
        color: "#F26722",
        members: ["ko", "psl", "pl2050", "nl", "razem"],
        defaultLoyalty: 86,
      },
      {
        id: "pakt-pis-rp",
        name: "Pakt PiS + Rozwój Plus",
        short: "PiS+R+",
        color: "#14357F",
        members: ["pis", "rp"],
        defaultLoyalty: 82,
      },
    ],
  },
  {
    id: "no-extremes",
    name: "Kordon bez skrajnych skrzydeł (bez Razem i KKP)",
    shortName: "Bez Razem i KKP",
    description:
      "Po stronie rządowej pakt bez Partii Razem; na prawicy porozumienie PiS, Konfederacji i Rozwój Plus bez Konfederacji Korony Polskiej.",
    pacts: [
      {
        id: "pakt-centrum-lew",
        name: "Pakt KO + PSL + PL2050 + NL",
        short: "Pakt Rządowy",
        color: "#F26722",
        members: ["ko", "psl", "pl2050", "nl"],
        defaultLoyalty: 88,
      },
      {
        id: "pakt-prawicy-bez-kkp",
        name: "Pakt PiS + Konf + R+",
        short: "PiS+Konf+R+",
        color: "#14357F",
        members: ["pis", "konf", "rp"],
        defaultLoyalty: 74,
      },
    ],
  },
  {
    id: "split-left",
    name: "Rozłam na lewicy (KO+PSL+PL2050 vs reszta)",
    shortName: "Bez Lewicy w pakcie",
    description:
      "Co się stanie, jeśli Nowa Lewica i Razem pójdą do Senatu osobno od KO, PSL i Polski 2050 wobec paktu PiS + Konfederacja.",
    pacts: [
      {
        id: "pakt-ko-td",
        name: "Pakt KO + PSL + PL2050",
        short: "KO+PSL+PL2050",
        color: "#F26722",
        members: ["ko", "psl", "pl2050"],
        defaultLoyalty: 88,
      },
      {
        id: "pakt-lewica",
        name: "Pakt Lewicy (NL + Razem)",
        short: "NL+Razem",
        color: "#D0021B",
        members: ["nl", "razem"],
        defaultLoyalty: 88,
      },
      {
        id: "pakt-prawicy",
        name: "Pakt PiS + Konf + R+",
        short: "PiS+Konf+R+",
        color: "#14357F",
        members: ["pis", "konf", "rp"],
        defaultLoyalty: 74,
      },
    ],
  },
  {
    id: "all-alone",
    name: "Każdy osobno (brak paktów)",
    shortName: "Bez paktów",
    description:
      "Czysta demonstracja większościowej ordynacji JOW: wszystkie partie wystawiają własnych kandydatów w każdym ze 100 okręgów.",
    pacts: [],
  },
];

export const DEFAULT_SENATE_PRESET_ID = "pakt15x-vs-split-right";
