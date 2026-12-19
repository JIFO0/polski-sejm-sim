import assert from "node:assert/strict";

import { computePollAverageForPeriod } from "./poll-average.ts";
import {
  POLLS_CSV_TEMPLATE,
  POLLS_JSON_TEMPLATE,
  parsePollsImportText,
  pollsToCsv,
} from "./poll-import.ts";

const csvParsed = parsePollsImportText(POLLS_CSV_TEMPLATE);
assert.equal(csvParsed.ok, true);
assert.equal(csvParsed.format, "csv");
assert.equal(csvParsed.polls.length, 1);
assert.equal(csvParsed.polls[0]?.id, "pollster-se-2026-12-01");
assert.equal(csvParsed.polls[0]?.results?.["ko"], 32.1);

const polishCsv = [
  "osrodek;zleceniodawca;od;do;publikacja;n;metoda;link;ko;pis;konf",
  'Instytut Testowy;Media;01.12.2026;02.12.2026;03.12.2026;1050;CAWI;https://example.com/1;"31,5%";22,4;13,2',
].join("\n");
const plParsed = parsePollsImportText(polishCsv);
assert.equal(plParsed.ok, true);
assert.equal(plParsed.polls[0]?.publishedAt, "2026-12-03");
assert.equal(plParsed.polls[0]?.fieldworkFrom, "2026-12-01");
assert.equal(plParsed.polls[0]?.sampleSize, 1050);
assert.equal(plParsed.polls[0]?.results?.["ko"], 31.5);
assert.equal(plParsed.polls[0]?.results?.["pis"], 22.4);

const jsonParsed = parsePollsImportText(POLLS_JSON_TEMPLATE);
assert.equal(jsonParsed.ok, true);
assert.equal(jsonParsed.format, "json");
assert.equal(jsonParsed.lastPollsUpdate, "2026-12-01");
assert.equal(jsonParsed.polls.length, 1);

const withMeta = parsePollsImportText(
  JSON.stringify([
    {
      id: "rp-meta",
      institute: "Research Partner",
      commissioner: null,
      fieldworkFrom: "2026-09-18",
      fieldworkTo: "2026-09-21",
      publishedAt: "2026-09-23",
      sampleSize: 1040,
      method: "CAWI",
      results: { ko: 28.8, pis: 19.2 },
      undecided: 11.5,
      turnout: 61.2,
      sourceUrl: "https://x.com/sieniutycz/status/2102760257416011906",
    },
  ]),
);
assert.equal(withMeta.ok, true);
assert.equal(withMeta.polls[0]?.undecided, 11.5);
assert.equal(withMeta.polls[0]?.turnout, 61.2);

const csvMeta = parsePollsImportText(
  [
    "id;institute;publishedAt;undecided;turnout;ko;pis",
    "csv-meta;Ośrodek;2026-12-03;9,5;58;30;20",
  ].join("\n"),
);
assert.equal(csvMeta.ok, true);
assert.equal(csvMeta.polls[0]?.undecided, 9.5);
assert.equal(csvMeta.polls[0]?.turnout, 58);

const roundtripCsv = pollsToCsv(jsonParsed.polls);
const reparsed = parsePollsImportText(roundtripCsv);
assert.equal(reparsed.ok, true);
assert.equal(reparsed.polls[0]?.id, "pollster-se-2026-12-01");
assert.equal(reparsed.polls[0]?.results?.["ko"], 32.1);

const badCsv = parsePollsImportText("id;institute\n1;Test");
assert.equal(badCsv.ok, false);

const periodAvg = computePollAverageForPeriod(
  { fromDay: "2026-11-01", toDay: "2026-11-25", weighted: false },
  undefined,
  new Date("2026-12-01T12:00:00Z"),
);
assert.ok(periodAvg);
assert.ok(periodAvg.polls.length >= 6);
const sumWeights = Object.values(periodAvg.weightShareByPollId).reduce((a, b) => a + b, 0);
assert.ok(Math.abs(sumWeights - 100) < 0.01);

console.log("poll-import.test.ts ok");
