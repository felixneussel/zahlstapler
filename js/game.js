export function validateName(value, players) {
  const name = value.trim();
  if (!name) throw new Error("Gib bitte einen Namen ein.");
  if (name.length > 30) throw new Error("Der Name darf höchstens 30 Zeichen lang sein.");
  if (players.some((player) => player.toLocaleLowerCase("de") === name.toLocaleLowerCase("de"))) {
    throw new Error("Dieser Name ist schon dabei. Wählt bitte unterschiedliche Namen.");
  }
  return name;
}

export function parseAnswer(value) {
  const normalized = value.trim().replace(",", ".");
  // Absichtlich keine Tausendertrennzeichen, Exponenten oder gemischten Separatoren.
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) {
    throw new Error("Gib bitte eine Zahl ein, zum Beispiel 0, 12 oder 2,5. Ohne Tausendertrennzeichen.");
  }
  const answer = Number(normalized);
  if (!Number.isFinite(answer)) throw new Error("Diese Zahl ist zu groß. Gib bitte eine kleinere Zahl ein.");
  return answer;
}

export class Game {
  constructor(pool, random = Math.random) {
    this.pool = pool;
    this.random = random;
    this.players = [];
    this.phase = "setup";
    this.round = null;
  }

  addPlayer(value) {
    if (this.phase !== "setup") return;
    this.players.push(validateName(value, this.players));
  }

  removePlayer(index) {
    if (this.phase === "setup") this.players.splice(index, 1);
  }

  startRound() {
    if (!["setup", "reveal", "exhausted"].includes(this.phase)) return;
    if (this.players.length < 3) throw new Error("Zum Spielen braucht ihr mindestens drei Personen.");
    const pair = this.pool.draw();
    if (!pair) {
      this.phase = "exhausted";
      this.round = null;
      return;
    }
    this.round = {
      pair,
      impostor: Math.floor(this.random() * this.players.length),
      answers: [],
    };
    this.phase = "handoff";
  }

  get currentPlayer() {
    return this.players[this.round?.answers.length ?? 0];
  }

  openQuestion() {
    if (this.phase === "handoff") this.phase = "question";
  }

  get currentQuestion() {
    if (this.phase !== "question") return null;
    return this.round.answers.length === this.round.impostor
      ? this.round.pair.impostorQuestion
      : this.round.pair.normalQuestion;
  }

  answer(value) {
    if (this.phase !== "question") return;
    this.round.answers.push(parseAnswer(value));
    this.phase = this.round.answers.length === this.players.length ? "discussion" : "handoff";
  }

  reveal() {
    if (this.phase === "discussion") this.phase = "reveal";
  }

  goToSetup() {
    this.round = null;
    this.phase = "setup";
  }
}
