import test from "node:test";
import assert from "node:assert/strict";
import { questions } from "../js/questions.js";
import { QuestionPool } from "../js/question-pool.js";
import { Game, parseAnswer, validateName } from "../js/game.js";

function makeGame(playerCount = 3, random = () => 0) {
  const pool = new QuestionPool(questions, [], () => 0);
  const game = new Game(pool, random);
  for (let index = 0; index < playerCount; index++) game.addPlayer(`Person ${index + 1}`);
  return game;
}

function finishRound(game) {
  for (let index = 0; index < game.players.length; index++) {
    game.openQuestion();
    game.answer(String(index));
  }
  assert.equal(game.phase, "discussion");
  game.reveal();
}

test("Namen werden getrimmt; leere und doppelte Namen werden abgelehnt", () => {
  assert.equal(validateName("  Alex  ", []), "Alex");
  assert.throws(() => validateName("  ", []));
  assert.throws(() => validateName(" aLEX ", ["Alex"]));
  assert.throws(() => validateName("x".repeat(31), []));
  const game = makeGame();
  game.removePlayer(1);
  assert.deepEqual(game.players, ["Person 1", "Person 3"]);
});

test("Null, negative Zahlen, Dezimalkomma und Dezimalpunkt sind gültig", () => {
  for (const [input, expected] of [["0", 0], ["-12", -12], [" 12,5 ", 12.5], ["2.5", 2.5], [",5", 0.5]]) {
    assert.equal(parseAnswer(input), expected);
  }
});

test("Leere, gemischte, nicht numerische und unendliche Antworten sind ungültig", () => {
  for (const input of ["", " ", "NaN", "Infinity", "1,2.3", "1,2,3", "1 000", "0x10", "1e3", "abc", "9".repeat(400)]) {
    assert.throws(() => parseAnswer(input), input);
  }
});

test("Unter drei Personen beginnt keine Runde und kein Paar wird verbraucht", () => {
  const game = makeGame(2);
  assert.throws(() => game.startRound());
  assert.equal(game.pool.remaining, questions.length);
  assert.equal(game.phase, "setup");
});

test("Jede mögliche Position kann bei 3 und bei 8 Personen der einzige Impostor sein", () => {
  for (const count of [3, 8]) {
    for (let impostor = 0; impostor < count; impostor++) {
      const game = makeGame(count, () => (impostor + 0.5) / count);
      game.startRound();
      const seen = [];
      for (let index = 0; index < count; index++) {
        assert.equal(game.phase, "handoff");
        assert.equal(game.currentQuestion, null);
        game.openQuestion();
        seen.push(game.currentQuestion);
        game.answer(String(index));
      }
      assert.equal(seen.filter((question) => question === game.round.pair.impostorQuestion).length, 1);
      assert.equal(seen[impostor], game.round.pair.impostorQuestion);
      assert.equal(game.phase, "discussion");
      assert.equal(game.currentQuestion, null);
      game.reveal();
      assert.equal(game.phase, "reveal");
    }
  }
});

test("Ungültige Antworten verändern weder Spieler noch Runde", () => {
  const game = makeGame();
  game.startRound();
  game.openQuestion();
  const question = game.currentQuestion;
  assert.throws(() => game.answer("keine Zahl"));
  assert.equal(game.phase, "question");
  assert.equal(game.round.answers.length, 0);
  assert.equal(game.currentPlayer, "Person 1");
  assert.equal(game.currentQuestion, question);
});

test("Doppeltes Absenden und vorzeitiges Aufdecken überspringen keine Schritte", () => {
  const game = makeGame();
  game.startRound();
  game.reveal();
  assert.equal(game.phase, "handoff");
  const pairId = game.round.pair.id;
  game.startRound();
  assert.equal(game.round.pair.id, pairId);
  assert.equal(game.pool.remaining, questions.length - 2);
  game.openQuestion();
  game.answer("0");
  game.answer("99");
  assert.deepEqual(game.round.answers, [0]);
  assert.equal(game.phase, "handoff");
  game.addPlayer("Zu spät");
  game.removePlayer(0);
  assert.equal(game.players.length, 3);
});

test("Mehrere Runden verbrauchen alle Einzelfragen ohne Wiederholung; Reset ist ausdrücklich", () => {
  const game = makeGame();
  const seen = new Set();
  for (let index = 0; index < questions.length / 2; index++) {
    game.startRound();
    for (const question of [game.round.pair.normal, game.round.pair.impostor]) {
      assert.ok(!seen.has(question.id));
      seen.add(question.id);
    }
    finishRound(game);
  }
  game.startRound();
  assert.equal(game.phase, "exhausted");
  assert.equal(game.pool.remaining, 0);
  assert.equal(game.round, null);
  game.pool.reset();
  game.startRound();
  assert.equal(game.phase, "handoff");
  assert.equal(seen.size, questions.length);
  assert.equal(game.pool.remaining, questions.length - 2);
  assert.equal(game.players.length, 3);
});

test("Abbrechen und Spielerwechsel behalten beide verbrauchten Fragen-IDs", () => {
  const game = makeGame();
  game.startRound();
  const firstIds = [game.round.pair.normal.id, game.round.pair.impostor.id];
  game.goToSetup();
  game.removePlayer(0);
  game.addPlayer("Neue Person");
  game.startRound();
  assert.ok(!firstIds.includes(game.round.pair.normal.id));
  assert.ok(!firstIds.includes(game.round.pair.impostor.id));
  assert.equal(game.pool.remaining, questions.length - 4);
});

test("Neue Fragen sind trotz bestehender Historie verfügbar; entfernte IDs stören nicht", () => {
  const pool = new QuestionPool(questions, [...questions.slice(0, -2).map((question) => question.id), "entfernte-id"], () => 0.99999);
  assert.equal(pool.remaining, 2);
  const pair = pool.draw();
  assert.deepEqual(new Set([pair.normal.id, pair.impostor.id]), new Set(questions.slice(-2).map((question) => question.id)));
  assert.equal(pool.draw(), null);
});

test("Doppelte IDs und unvollständige Fragen werden früh erkannt", () => {
  assert.throws(() => new QuestionPool([questions[0], questions[0]]));
  assert.throws(() => new QuestionPool([{ id: "unvollständig" }]));
  assert.equal(new QuestionPool([]).draw(), null);
});
