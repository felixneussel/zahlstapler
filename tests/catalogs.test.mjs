import test from "node:test";
import assert from "node:assert/strict";
import { catalogs, allQuestions, DEFAULT_CATALOG_ID } from "../js/catalogs.js";
import { questions as original } from "../js/questions.js";
import { sources } from "../js/sources.js";
import { QuestionPool, areCompatible } from "../js/question-pool.js";
import { reviewedNewFacts } from "./reviewed-new-facts.mjs";

const normalize = (text) => text.normalize("NFKC").toLocaleLowerCase("de").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const fresh = catalogs.find((c) => c.id === DEFAULT_CATALOG_ID);
test("400 global unterschiedliche Fragen und IDs, alter Katalog unverändert, neuer Katalog 100 + 100", () => {
  assert.equal(catalogs.length, 2);
  assert.equal(new Set(catalogs.map((c) => c.id)).size, 2);
  assert.equal(catalogs[0].questions, original);
  assert.equal(allQuestions.length, 400);
  assert.equal(new Set(allQuestions.map((q) => q.id)).size, 400);
  assert.equal(new Set(allQuestions.map((q) => normalize(q.text))).size, 400);
  assert.equal(fresh.questions.length, 200);
  for (const kind of ["personal", "fact"]) assert.equal(fresh.questions.filter((q) => q.kind === kind).length, 100);
  new QuestionPool(fresh.questions);
  for (const q of fresh.questions) {
    assert.ok(fresh.questions.filter((other) => areCompatible(q, other)).length >= 2, q.id);
    if (q.kind === "personal") assert.equal(q.answer, undefined);
  }
});

test("Alle 100 neuen Wissensantworten, Einheiten und Quellen entsprechen dem Rechercheprotokoll", () => {
  const facts = fresh.questions.filter((q) => q.kind === "fact");
  assert.equal(Object.keys(reviewedNewFacts).length, 100);
  for (const q of facts) {
    assert.deepEqual([q.answer.value, q.unit, q.answer.sourceId], reviewedNewFacts[q.id], q.id);
    assert.equal(q.referenceValue, q.answer.value, q.id);
    const source = sources[q.answer.sourceId];
    assert.ok(source?.title, q.id);
    assert.equal(new URL(source.url).protocol, "https:");
    assert.equal(source.checkedAt, "2026-12-28");
  }
  assert.deepEqual(new Set(allQuestions.filter((q) => q.kind === "fact").map((q) => q.answer.sourceId)), new Set(Object.keys(sources)));
});

test("Neue Filmumsätze und wichtige Umrechnungen sind korrekt übertragen", () => {
  const dollars = [1110187241, 1078958629, 1008480339, 975811333, 941637960,
    932543145, 898172165, 863656719, 830436267, 811568944];
  fresh.questions.filter((q) => q.category === "Film").forEach((q, i) => assert.equal(Math.round(q.answer.value * 1e6), dollars[i]));
  const value = (id) => reviewedNewFacts[`fresh-fact-${id}`][0];
  assert.equal(value("006") * 1000, 695700);
  assert.equal(value("016") * 1000, 344400);
  assert.equal(value("019") * 1000, 2166086);
  assert.equal(value("028"), Math.round(605 * 0.3048 * 10) / 10);
  assert.equal(value("055"), 50 * 0.3048);
  assert.equal(value("065"), 6 + 12 + 8);
  assert.equal(value("066"), 6 * 9);
  assert.equal(value("086"), 2 ** 6 - 1);
});

test("Zehn vollständige Durchläufe des neuen Katalogs: je 100 Runden ohne Wiederholung oder unpassende Paare", () => {
  for (let seed = 1; seed <= 10; seed++) {
    let state = seed;
    const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    const pool = new QuestionPool(fresh.questions, [], random);
    const seen = new Set();
    assert.equal(pool.remainingRounds, 100);
    for (let round = 0; round < 100; round++) {
      const pair = pool.draw();
      assert.ok(pair);
      assert.ok(areCompatible(pair.normal, pair.impostor));
      for (const q of [pair.normal, pair.impostor]) {
        assert.ok(!seen.has(q.id), `${seed}: ${q.id}`);
        seen.add(q.id);
      }
      assert.equal(pool.remainingRounds, 99 - round);
    }
    assert.equal(seen.size, 200);
    assert.equal(pool.remaining, 0);
    assert.equal(pool.draw(), null);
  }
});
