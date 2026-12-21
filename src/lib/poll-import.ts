import {
  KNOWN_RESULT_KEYS,
  parsePollDataset,
  type Poll,
  type PollMethod,
} from "@/lib/poll-average";

export interface PollImportResult {
  ok: boolean;
  format: "json" | "csv";
  polls: Poll[];
  lastPollsUpdate: string | null;
  errors: string[];
  warnings: string[];
}

const CSV_HEADER_ALIASES: Record<string, string> = {
  id: "id",
  institute: "institute",
  osrodek: "institute",
  ośrodek: "institute",
  pracownia: "institute",
  commissioner: "commissioner",
  client: "commissioner",
  zleceniodawca: "commissioner",
  zamawiajacy: "commissioner",
  zamawiający: "commissioner",
  fieldworkfrom: "fieldworkFrom",
  fieldwork_from: "fieldworkFrom",
  od: "fieldworkFrom",
  badanie_od: "fieldworkFrom",
  fieldworkto: "fieldworkTo",
  fieldwork_to: "fieldworkTo",
  do: "fieldworkTo",
  badanie_do: "fieldworkTo",
  publishedat: "publishedAt",
  published_at: "publishedAt",
  publikacja: "publishedAt",
  data: "publishedAt",
  data_publikacji: "publishedAt",
  samplesize: "sampleSize",
  sample_size: "sampleSize",
  proba: "sampleSize",
  próba: "sampleSize",
  n: "sampleSize",
  method: "method",
  metoda: "method",
  methoddetail: "methodDetail",
  method_detail: "methodDetail",
  opis_metody: "methodDetail",
  publicationtitle: "publicationTitle",
  publication_title: "publicationTitle",
  tytul: "publicationTitle",
  tytuł: "publicationTitle",
  sourceurl: "sourceUrl",
  source_url: "sourceUrl",
  source: "sourceUrl",
  link: "sourceUrl",
  zrodlo: "sourceUrl",
  źródło: "sourceUrl",
  ko: "ko",
  pis: "pis",
  konf: "konf",
  konfederacja: "konf",
  kkp: "kkp",
  korona: "kkp",
  nl: "nl",
  lewica: "nl",
  nowa_lewica: "nl",
  razem: "razem",
  rp: "rp",
  "r+": "rp",
  rozwoj_plus: "rp",
  psl: "psl",
  pl2050: "pl2050",
  polska2050: "pl2050",
  td: "td",
  trzecia_droga: "td",
  inne: "inne",
  undecided: "undecided",
  niezdecydowani: "undecided",
  niezdecydowanych: "undecided",
  trudno_powiedziec: "undecided",
  trudno_powiedzieć: "undecided",
  turnout: "turnout",
  frekwencja: "turnout",
  deklarowana_frekwencja: "turnout",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

function normalizeDate(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s || s === "-" || s.toLowerCase() === "null") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Obsługa DD.MM.YYYY -> YYYY-MM-DD
  const pl = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (pl) {
    const [, d, m, y] = pl;
    return `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
  }
  return s;
}

function normalizeNumber(raw: unknown): number | null {
  if (raw == null) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const s = String(raw).trim().replace(/%$/, "").replace(/\s+/g, "").replace(",", ".");
  if (!s || s === "-" || s.toLowerCase() === "null" || s.toLowerCase() === "n/a") return null;
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

function normalizeMethod(raw: unknown): PollMethod | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s || s === "-" || s.toLowerCase() === "null") return null;
  const upper = s.toUpperCase();
  if (upper === "CATI") return "CATI";
  if (upper === "CAWI") return "CAWI";
  if (upper === "MIX" || upper === "MIXED" || upper === "MIX-MODE" || upper === "CATI/CAWI") {
    return "mix";
  }
  return s as PollMethod;
}

function normalizeText(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s || s === "-" || s.toLowerCase() === "null") return null;
  return s;
}

function autoId(
  item: {
    id?: string | null | undefined;
    institute?: string | null | undefined;
    fieldworkFrom?: string | null | undefined;
    publishedAt?: string | null | undefined;
  },
  idx: number,
): string {
  const explicit = normalizeText(item.id);
  if (explicit) return explicit;
  const instPart = slugify(item.institute || "poll") || "poll";
  const datePart = item.fieldworkFrom || item.publishedAt || `row-${idx + 1}`;
  return `${instPart}-${datePart}`;
}

function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function detectCsvDelimiter(headerLine: string): string {
  const counts = [";", ",", "\t"].map((d) => ({
    d,
    n: headerLine.split(d).length - 1,
  }));
  counts.sort((a, b) => b.n - a.n);
  return counts[0] && counts[0].n > 0 ? counts[0].d : ";";
}

function coercePollCandidate(raw: Record<string, unknown>, idx: number): Poll {
  const institute = normalizeText(raw["institute"]);
  const commissioner = normalizeText(raw["commissioner"] ?? raw["client"]);
  const fieldworkFrom = normalizeDate(raw["fieldworkFrom"]);
  const fieldworkTo = normalizeDate(raw["fieldworkTo"]);
  const publishedAt = normalizeDate(raw["publishedAt"]);
  const sampleNum = normalizeNumber(raw["sampleSize"]);
  const sampleSize = sampleNum != null ? Math.round(sampleNum) : null;
  const method = normalizeMethod(raw["method"]);
  const methodDetail = normalizeText(raw["methodDetail"]);
  const publicationTitle = normalizeText(raw["publicationTitle"]);
  const sourceUrl = normalizeText(raw["sourceUrl"]);
  const undecided = normalizeNumber(raw["undecided"]);
  const turnout = normalizeNumber(raw["turnout"]);

  const rawResults =
    raw["results"] && typeof raw["results"] === "object" && !Array.isArray(raw["results"])
      ? (raw["results"] as Record<string, unknown>)
      : raw;

  const results: Record<string, number> = {};
  for (const key of KNOWN_RESULT_KEYS) {
    const val = normalizeNumber(rawResults[key]);
    if (val != null) results[key] = val;
  }

  return {
    id: autoId({ id: raw["id"] as string | undefined, institute, fieldworkFrom, publishedAt }, idx),
    institute,
    commissioner,
    fieldworkFrom,
    fieldworkTo,
    publishedAt,
    sampleSize,
    method,
    ...(methodDetail ? { methodDetail } : {}),
    ...(publicationTitle ? { publicationTitle } : {}),
    results: Object.keys(results).length > 0 ? results : null,
    ...(undecided != null ? { undecided } : {}),
    ...(turnout != null ? { turnout } : {}),
    sourceUrl,
  };
}

export function parsePollsImportText(rawText: string): PollImportResult {
  const text = rawText.replace(/^\uFEFF/, "").trim();
  if (!text) {
    return {
      ok: false,
      format: "json",
      polls: [],
      lastPollsUpdate: null,
      errors: ["Pusty plik lub tekst."],
      warnings: [],
    };
  }

  const warnings: string[] = [];
  const looksJson = text.startsWith("[") || text.startsWith("{");

  if (looksJson) {
    try {
      const parsed = JSON.parse(text) as unknown;
      let items: unknown[];
      let lastPollsUpdate: string | null = null;
      if (Array.isArray(parsed)) {
        items = parsed;
      } else if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        lastPollsUpdate = normalizeDate(
          obj["lastPollsUpdate"] ?? obj["lastCheckDate"] ?? obj["updatedAt"],
        );
        if (Array.isArray(obj["polls"])) {
          items = obj["polls"];
        } else {
          items = [obj];
        }
      } else {
        return {
          ok: false,
          format: "json",
          polls: [],
          lastPollsUpdate: null,
          errors: ["JSON musi być tablicą sondaży albo obiektem z polem polls."],
          warnings: [],
        };
      }

      const candidates = items.map((entry, idx) => {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          throw new Error(`Wpis #${idx + 1} nie jest obiektem.`);
        }
        return coercePollCandidate(entry as Record<string, unknown>, idx);
      });
      const validated = parsePollDataset(candidates);
      for (const p of validated) {
        if (!p.publishedAt)
          warnings.push(`Sondaż ${p.id} nie ma daty publikacji — nie wejdzie do średniej.`);
        if (!p.sourceUrl) warnings.push(`Sondaż ${p.id} nie ma linku źródłowego (sourceUrl).`);
      }
      return {
        ok: true,
        format: "json",
        polls: validated,
        lastPollsUpdate,
        errors: [],
        warnings,
      };
    } catch (err) {
      return {
        ok: false,
        format: "json",
        polls: [],
        lastPollsUpdate: null,
        errors: [err instanceof Error ? err.message : "Błąd parsowania JSON."],
        warnings: [],
      };
    }
  }

  // CSV
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = detectCsvDelimiter(firstLine);
  const rows = parseCsvRows(text, delimiter);
  if (rows.length < 2) {
    return {
      ok: false,
      format: "csv",
      polls: [],
      lastPollsUpdate: null,
      errors: ["Plik CSV musi zawierać wiersz nagłówków i co najmniej jeden wiersz danych."],
      warnings: [],
    };
  }

  const headers = rows[0]!.map((h) => {
    const clean = h.trim().toLowerCase().replace(/\s+/g, "_");
    return CSV_HEADER_ALIASES[clean] ?? h.trim();
  });

  if (!headers.some((h) => KNOWN_RESULT_KEYS.includes(h as (typeof KNOWN_RESULT_KEYS)[number]))) {
    return {
      ok: false,
      format: "csv",
      polls: [],
      lastPollsUpdate: null,
      errors: [
        "Brak kolumn z wynikami partii (np. ko, pis, konf, kkp, nl, razem, rp, psl, pl2050).",
      ],
      warnings: [],
    };
  }

  try {
    const candidates: Poll[] = [];
    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i]!;
      const raw: Record<string, unknown> = {};
      headers.forEach((h, colIdx) => {
        if (h) raw[h] = cells[colIdx] ?? "";
      });
      candidates.push(coercePollCandidate(raw, i - 1));
    }
    const validated = parsePollDataset(candidates);
    for (const p of validated) {
      if (!p.publishedAt)
        warnings.push(`Sondaż ${p.id} nie ma daty publikacji — nie wejdzie do średniej.`);
      if (!p.sourceUrl) warnings.push(`Sondaż ${p.id} nie ma linku źródłowego (sourceUrl).`);
    }
    return {
      ok: true,
      format: "csv",
      polls: validated,
      lastPollsUpdate: null,
      errors: [],
      warnings,
    };
  } catch (err) {
    return {
      ok: false,
      format: "csv",
      polls: [],
      lastPollsUpdate: null,
      errors: [err instanceof Error ? err.message : "Błąd walidacji CSV."],
      warnings: [],
    };
  }
}

function escapeCsvCell(value: unknown): string {
  if (value == null) return "";
  const str = String(value);
  if (/[;"\r\n,]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function pollsToCsv(polls: Poll[]): string {
  const metaCols = [
    "id",
    "institute",
    "commissioner",
    "fieldworkFrom",
    "fieldworkTo",
    "publishedAt",
    "sampleSize",
    "method",
    "methodDetail",
    "publicationTitle",
    "sourceUrl",
    "undecided",
    "turnout",
  ] as const;
  const header = [...metaCols, ...KNOWN_RESULT_KEYS].join(";");
  const lines = polls.map((p) => {
    const metaVals = [
      p.id,
      p.institute,
      p.commissioner,
      p.fieldworkFrom,
      p.fieldworkTo,
      p.publishedAt,
      p.sampleSize,
      p.method,
      p.methodDetail ?? "",
      p.publicationTitle ?? "",
      p.sourceUrl,
      p.undecided ?? "",
      p.turnout ?? "",
    ].map(escapeCsvCell);
    const partyVals = KNOWN_RESULT_KEYS.map((k) =>
      p.results && p.results[k] != null ? String(p.results[k]) : "",
    );
    return [...metaVals, ...partyVals].join(";");
  });
  return "\uFEFF" + [header, ...lines].join("\r\n");
}

export const POLLS_CSV_TEMPLATE =
  "id;institute;commissioner;fieldworkFrom;fieldworkTo;publishedAt;sampleSize;method;methodDetail;publicationTitle;sourceUrl;undecided;turnout;ko;pis;konf;kkp;nl;razem;rp;psl;pl2050;inne\r\n" +
  "pollster-se-2026-12-01;Instytut Badań Pollster dla Super Expressu;Super Express;2026-12-01;2026-12-02;2026-12-03;1020;CAWI;badanie metodą CAWI na próbie 1020 dorosłych Polaków;Sondaż Pollster dla Super Expressu;https://polityka.se.pl/przyklad.html;;;32.1;22.4;13.5;7.2;7.8;4.1;4.8;3.6;1.8;0.7\r\n";

export const POLLS_JSON_TEMPLATE = JSON.stringify(
  {
    lastPollsUpdate: "2026-12-01",
    polls: [
      {
        id: "pollster-se-2026-12-01",
        institute: "Instytut Badań Pollster dla Super Expressu",
        commissioner: "Super Express",
        fieldworkFrom: "2026-12-01",
        fieldworkTo: "2026-12-02",
        publishedAt: "2026-12-03",
        sampleSize: 1020,
        method: "CAWI",
        methodDetail: "badanie zrealizowane metodą CAWI na próbie 1020 dorosłych Polaków",
        publicationTitle: "Sondaż Instytutu Badań Pollster dla Super Expressu",
        results: {
          ko: 32.1,
          pis: 22.4,
          konf: 13.5,
          kkp: 7.2,
          nl: 7.8,
          rp: 4.8,
          razem: 4.1,
          psl: 3.6,
          pl2050: 1.8,
          inne: 0.7,
        },
        sourceUrl: "https://polityka.se.pl/przyklad.html",
        undecided: null,
        turnout: null,
      },
    ],
  },
  null,
  2,
);
