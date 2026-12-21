import assert from "node:assert/strict";
import { SENATE_TOTAL_SEATS } from "../data/senateDistricts.ts";
import {
  computeSenateSwingCurve,
  createDefaultSenateScenario,
  decodeSenateFromHash,
  encodeSenateToHash,
  simulateSenate,
} from "./senate-simulation.ts";

const sampleNational = {
  ko: 32.0,
  pis: 22.0,
  konf: 13.5,
  kkp: 8.0,
  nl: 6.5,
  rp: 4.5,
  razem: 4.5,
  psl: 3.5,
  pl2050: 1.5,
};

// 1. Pakt 15 X vs rozbita prawica
const sc1 = createDefaultSenateScenario(sampleNational, "pakt15x-vs-split-right");
const res1 = simulateSenate(sc1);
assert.equal(res1.districts.length, SENATE_TOTAL_SEATS);
const totalSeats1 = Object.values(res1.seatsByEntity).reduce((a, b) => a + b, 0);
assert.equal(totalSeats1, 100);
assert.equal(
  res1.tossupCount + res1.leanCount + res1.likelyCount + res1.safeCount,
  100,
);

// 2. Blok na blok should give right bloc noticeably more seats than split right
const sc2 = createDefaultSenateScenario(sampleNational, "bloc-vs-bloc");
const res2 = simulateSenate(sc2);
const totalSeats2 = Object.values(res2.seatsByEntity).reduce((a, b) => a + b, 0);
assert.equal(totalSeats2, 100);
assert.ok(
  (res2.seatsByEntity["pakt-prawicy"] ?? 0) > (res1.seatsByEntity["pis"] ?? 0),
  "Consolidated right pact must gain seats over split right in FPTP",
);

// 3. No pacts: every winning entity is an individual party
const sc3 = createDefaultSenateScenario(sampleNational, "all-alone");
const res3 = simulateSenate(sc3);
assert.equal(Object.keys(res3.seatsByPact).length, 0);
assert.equal(Object.values(res3.seatsByParty).reduce((a, b) => a + b, 0), 100);

// 4. Spoiler lowers leader share in district 5
const sc4 = { ...sc2, spoilers: { 5: 15 } };
const res4 = simulateSenate(sc4);
const d5 = res4.districts.find((d) => d.id === 5)!;
assert.equal(Math.round(d5.contestShares["spoiler"] ?? 0), 15);

// 5. Swing curve monotonicity
const curve = computeSenateSwingCurve(sc2, "pakt-15x", "pakt-prawicy");
assert.equal(curve.length, 17);
assert.ok(curve[curve.length - 1]!.entityASeats >= curve[0]!.entityASeats);

// 6. Hash round-trip
const encoded = encodeSenateToHash(sc2);
const decoded = decodeSenateFromHash(encoded);
assert.ok(decoded);
assert.equal(decoded.pacts.length, sc2.pacts.length);
assert.equal(decoded.nationalShares["ko"], 32.0);

console.log(
  `senate-simulation.test.ts ok (split: 15X=${res1.seatsByEntity["pakt-15x"] ?? 0}, PiS=${res1.seatsByEntity["pis"] ?? 0} | bloc: 15X=${res2.seatsByEntity["pakt-15x"] ?? 0}, Prawica=${res2.seatsByEntity["pakt-prawicy"] ?? 0})`,
);
