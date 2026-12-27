import test from "node:test";
import assert from "node:assert/strict";
import { questions } from "../js/questions.js";
import { sources } from "../js/sources.js";
import { QuestionPool, areCompatible, MAX_SCALE_RATIO } from "../js/question-pool.js";
import { reviewedFacts } from "./reviewed-facts.mjs";

const normalize = (text) => text.normalize("NFKC").toLocaleLowerCase("de").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function example(id, value, kind = "personal") {
  return { id, kind, text: `Testfrage ${id}?`, referenceValue: value, unit: "Anzahl", category: "Test",
    ...(kind === "fact" ? { answer: { value, sourceId: "test-source" } } : {}) };
}
function seededRandom(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}

test("Genau 200 unterschiedliche Fragen und IDs, davon 120 persönlich und 80 Wissen", () => {
  assert.equal(questions.length, 200);
  assert.equal(new Set(questions.map((q) => q.id)).size, 200);
  assert.equal(new Set(questions.map((q) => normalize(q.text))).size, 200);
  assert.equal(questions.filter((q) => q.kind === "personal").length, 120);
  assert.equal(questions.filter((q) => q.kind === "fact").length, 80);
  new QuestionPool(questions);
  for (const question of questions) {
    assert.ok(questions.filter((other) => areCompatible(question, other)).length >= 2, question.id);
    if (question.kind === "personal") assert.equal(question.answer, undefined);
  }
});

test("Alle 80 Wissensantworten stimmen mit der redaktionellen Quellenprüfung überein", () => {
  const facts = questions.filter((q) => q.kind === "fact");
  assert.equal(Object.keys(reviewedFacts).length, 80);
  for (const question of facts) {
    const [value, unit, sourceId] = reviewedFacts[question.id];
    assert.equal(question.answer.value, value, question.id);
    assert.equal(question.referenceValue, value, question.id);
    assert.equal(question.unit, unit, question.id);
    assert.equal(question.answer.sourceId, sourceId, question.id);
    const source = sources[sourceId];
    assert.ok(source?.title, question.id);
    assert.equal(new URL(source.url).protocol, "https:");
    assert.match(source.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.deepEqual(new Set(facts.map((q) => q.answer.sourceId)), new Set(Object.keys(sources)));
});

test("Umrechnung der Kinoeinnahmen in Millionen verliert keine Dollar", () => {
  const grosses = [2923710708, 2264812968, 1671537444, 1503260455, 1447138421, 1453683476, 1360783214, 1034759220];
  questions.filter((q) => q.category === "Film").forEach((question, index) => {
    assert.equal(question.unit, "Millionen US-Dollar");
    assert.equal(Math.round(question.answer.value * 1000000), grosses[index]);
  });
});

test("Kompatibilität verlangt gleiche Art, verschiedene IDs und höchstens Faktor vier", () => {
  assert.equal(MAX_SCALE_RATIO, 4);
  assert.ok(areCompatible(example("a", 10), example("b", 40)));
  assert.ok(!areCompatible(example("a", 10), example("b", 40.001)));
  assert.ok(!areCompatible(example("a", 10), example("a", 10)));
  assert.ok(!areCompatible(example("a", 10), example("b", 10, "fact")));
});

test("Dieselbe Frage kann verschiedene Partner und beide Rollen erhalten", () => {
  const data = [example("a", 10), example("b", 11), example("c", 12), example("d", 13)];
  const observed = new Set();
  for (const pairChoice of [0, 0.2, 0.4, 0.6, 0.8, 0.9999]) {
    for (const orientation of [0.1, 0.9]) {
      let step = 0;
      const pool = new QuestionPool(data, [], () => step++ === 0 ? pairChoice : orientation);
      const pair = pool.draw();
      observed.add(`${pair.normal.id}|${pair.impostor.id}`);
    }
  }
  assert.equal(observed.size, 12); // Alle sechs Kombinationen in beiden Richtungen.
});

test("Eine zufällige mittlere Paarung darf die restlichen Fragen nicht stranden lassen", () => {
  // b+c wäre kompatibel, würde aber a+d als unspielbaren Rest übriglassen.
  const data = [example("a", 1), example("b", 2), example("c", 4), example("d", 8)];
  for (const seed of [1, 23, 987]) {
    const pool = new QuestionPool(data, [], seededRandom(seed));
    assert.equal(pool.remainingRounds, 2);
    assert.ok(pool.draw());
    assert.equal(pool.remainingRounds, 1);
    assert.ok(pool.draw());
    assert.equal(pool.remaining, 0);
    assert.equal(pool.draw(), null);
  }
});

test("Unpassende oder einzelne Restfragen werden nicht erneut verwendet oder unpassend gepaart", () => {
  const pool = new QuestionPool([example("a", 1), example("b", 100)]);
  assert.equal(pool.remaining, 2);
  assert.equal(pool.remainingRounds, 0);
  assert.equal(pool.draw(), null);
  assert.equal(pool.usedIds.size, 0);
  assert.equal(new QuestionPool([example("a", 1)]).draw(), null);
});

test("Ungültige Größenordnungen, doppelte Texte und unbelegte Wissensfragen werden abgelehnt", () => {
  for (const value of [0, -1, NaN, Infinity]) assert.throws(() => new QuestionPool([example("a", value)]));
  assert.throws(() => new QuestionPool([example("a", 1), { ...example("b", 1), text: " Testfrage A? " }]));
  const missingAnswer = example("a", 1, "fact");
  delete missingAnswer.answer;
  assert.throws(() => new QuestionPool([missingAnswer]));
});

// Exhaustive Suche auf kleinen Beispielen kontrolliert die unabhängige
// Optimalitätsbehauptung des sortierten Algorithmus (kein Implementierungsabbild).
function bruteForceRounds(data) {
  if (data.length < 2) return 0;
  let best = bruteForceRounds(data.slice(1));
  for (let index = 1; index < data.length; index++) {
    if (areCompatible(data[0], data[index])) {
      best = Math.max(best, 1 + bruteForceRounds(data.filter((_, position) => position !== 0 && position !== index)));
    }
  }
  return best;
}
test("Die maximale Rundenzahl entspricht einer vollständigen Suche auf kleinen gemischten Pools", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const random = seededRandom(seed);
    const data = Array.from({ length: 8 }, (_, index) => example(`q-${index}`, 1 + Math.floor(random() * 40), random() < 0.4 ? "fact" : "personal"));
    const pool = new QuestionPool(data, [], random);
    assert.equal(pool.remainingRounds, bruteForceRounds(data));
    while (pool.remainingRounds) {
      const before = pool.remainingRounds;
      const pair = pool.draw();
      assert.ok(areCompatible(pair.normal, pair.impostor));
      assert.equal(pool.remainingRounds, before - 1);
    }
  }
});

test("Zehn zufällige vollständige Sitzungen: jeweils 100 Runden und keine einzige wiederholte Frage", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const pool = new QuestionPool(questions, [], seededRandom(seed));
    const seen = new Set();
    assert.equal(pool.remainingRounds, 100);
    for (let round = 0; round < 100; round++) {
      const pair = pool.draw();
      assert.ok(pair);
      assert.ok(areCompatible(pair.normal, pair.impostor));
      for (const question of [pair.normal, pair.impostor]) {
        assert.ok(!seen.has(question.id), `${seed}: ${question.id}`);
        seen.add(question.id);
      }
      assert.equal(pool.remainingRounds, 99 - round);
    }
    assert.equal(seen.size, 200);
    assert.equal(pool.remaining, 0);
    assert.equal(pool.draw(), null);
  }
});
