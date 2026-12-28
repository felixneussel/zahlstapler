import test from "node:test";
import assert from "node:assert/strict";
import { HistoryStore, browserStorage } from "../js/history.js";
import { catalogs, DEFAULT_CATALOG_ID } from "../js/catalogs.js";
import { QuestionPool } from "../js/question-pool.js";
import { Game } from "../js/game.js";

const ids = catalogs.map((c) => c.id);
const key = "zahl.stapler.history.v1:/test/";
class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
}
const create = (storage, storageKey = key) => new HistoryStore(storage, storageKey, ids, DEFAULT_CATALOG_ID);

test("Erstbesuch startet mit frischem Katalog; kein unnötiger Schreibzugriff", () => {
  const storage = new MemoryStorage();
  const history = create(storage);
  assert.equal(history.selectedCatalog, DEFAULT_CATALOG_ID);
  assert.equal(history.getUsed(DEFAULT_CATALOG_ID).size, 0);
  assert.equal(history.warning, "");
  assert.equal(storage.data.size, 0);
});

test("Fragen-IDs und Katalogauswahl überleben einen vollständigen Neustart", () => {
  const storage = new MemoryStorage();
  const history = create(storage);
  history.markUsed(ids[1], ["fresh-personal-001", "fresh-personal-002"]);
  history.select(ids[0]);
  const restored = create(storage);
  assert.equal(restored.selectedCatalog, ids[0]);
  assert.deepEqual([...restored.getUsed(ids[1])], ["fresh-personal-001", "fresh-personal-002"]);
  assert.equal(restored.warning, "");
});

test("Katalogwechsel und Zurücksetzen ändern ausschließlich den gewählten Verlauf", () => {
  const storage = new MemoryStorage();
  const history = create(storage);
  history.markUsed(ids[0], ["personal-0001"]);
  history.markUsed(ids[1], ["fresh-personal-001"]);
  history.select(ids[0]);
  history.reset(ids[1]);
  const restored = create(storage);
  assert.equal(restored.selectedCatalog, ids[0]);
  assert.deepEqual([...restored.getUsed(ids[0])], ["personal-0001"]);
  assert.equal(restored.getUsed(ids[1]).size, 0);
});

test("Zwei nacheinander schreibende Instanzen vereinigen den Verlauf, statt ihn zu überschreiben", () => {
  const storage = new MemoryStorage();
  const first = create(storage);
  const second = create(storage);
  first.markUsed(ids[1], ["a", "b"]);
  second.markUsed(ids[1], ["b", "c"]);
  first.refresh();
  assert.deepEqual([...first.getUsed(ids[1])], ["a", "b", "c"]);
  const copy = first.getUsed(ids[1]);
  copy.clear();
  assert.equal(first.getUsed(ids[1]).size, 3);
});

test("Unabhängige Website-Pfade besitzen unabhängige Verläufe", () => {
  const storage = new MemoryStorage();
  create(storage).markUsed(ids[1], ["a", "b"]);
  assert.equal(create(storage, "zahl.stapler.history.v1:/anders/").getUsed(ids[1]).size, 0);
});

test("Nicht verfügbarer oder blockierter Speicher verhindert das Spielen nicht und zeigt eine Warnung", () => {
  const denied = { getItem() { throw new Error("SecurityError"); } };
  for (const storage of [null, denied]) {
    const history = create(storage);
    history.markUsed(ids[1], ["a", "b"]);
    history.select(ids[0]);
    assert.equal(history.getUsed(ids[1]).size, 2);
    assert.equal(history.selectedCatalog, ids[0]);
    assert.match(history.warning, /Neuladen verloren/);
    history.reset(ids[1]);
    assert.equal(history.getUsed(ids[1]).size, 0);
  }
  assert.equal(browserStorage(), null); // Ohne Browserzugriff kein Absturz.
});

test("Volles Speicher-Kontingent hält IDs im Arbeitsspeicher und meldet das fehlgeschlagene Speichern", () => {
  const storage = new MemoryStorage();
  storage.setItem = () => { throw new Error("QuotaExceededError"); };
  const history = create(storage);
  history.markUsed(ids[1], ["a", "b"]);
  history.markUsed(ids[1], ["c", "d"]);
  assert.equal(history.getUsed(ids[1]).size, 4);
  assert.match(history.warning, /nicht dauerhaft gespeichert/);
  assert.equal(create(storage).getUsed(ids[1]).size, 0);
});

test("Beschädigte, fremde oder nicht unterstützte gespeicherte Daten werden sicher abgefangen", () => {
  const bad = ["{", "null", "[]", '{"version":2}',
    JSON.stringify({ version: 1, selectedCatalog: ids[1], catalogs: null }),
    JSON.stringify({ version: 1, selectedCatalog: "fremd", catalogs: {} }),
    JSON.stringify({ version: 1, selectedCatalog: ids[1], catalogs: { [ids[1]]: [17] } })];
  for (const raw of bad) {
    const storage = new MemoryStorage();
    storage.setItem(key, raw);
    const history = create(storage);
    assert.equal(history.selectedCatalog, DEFAULT_CATALOG_ID);
    assert.match(history.warning, /nicht geladen/);
    history.markUsed(ids[1], ["a", "b"]);
    assert.equal(history.getUsed(ids[1]).size, 2);
  }
});

test("Unbekannte Kataloge können keine gespeicherten Verläufe verändern", () => {
  const history = create(new MemoryStorage());
  for (const action of [() => history.select("fremd"), () => history.reset("fremd"), () => history.markUsed("fremd", ["a"])]) {
    assert.throws(action, /Unbekannter/);
  }
});

test("Über wiederholte Neustarts bleiben beide Rollen verbraucht; Namen und Antworten werden niemals gespeichert", () => {
  const storage = new MemoryStorage();
  const catalog = catalogs[1];
  const seen = new Set();
  for (let reload = 0; reload < 6; reload++) {
    const history = create(storage);
    const pool = new QuestionPool(catalog.questions, history.getUsed(catalog.id), () => 0.3);
    const game = new Game(pool, () => 0.7);
    for (const name of ["Testperson Alice", "Testperson Bob", "Testperson Charlie"]) game.addPlayer(name);
    game.startRound();
    const selected = [game.round.pair.normal.id, game.round.pair.impostor.id];
    history.markUsed(catalog.id, selected);
    for (const id of selected) { assert.ok(!seen.has(id)); seen.add(id); }
    for (let player = 0; player < 3; player++) { game.openQuestion(); game.answer("123456789"); }
    game.reveal();
    const raw = storage.getItem(key);
    assert.ok(!raw.includes("Testperson"));
    assert.ok(!raw.includes("123456789"));
    const saved = JSON.parse(raw);
    assert.deepEqual(Object.keys(saved).sort(), ["catalogs", "selectedCatalog", "version"]);
    assert.equal(saved.catalogs[catalog.id].length, seen.size);
    assert.equal(new QuestionPool(catalog.questions, create(storage).getUsed(catalog.id)).remaining, 200 - seen.size);
  }
});
