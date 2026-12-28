import { catalogs, DEFAULT_CATALOG_ID } from "./catalogs.js";
import { QuestionPool } from "./question-pool.js";
import { Game } from "./game.js";
import { sources } from "./sources.js";
import { HistoryStore, browserStorage } from "./history.js";

const history = new HistoryStore(browserStorage(), `zahl.stapler.history.v1:${new URL("../", import.meta.url).pathname}`,
  catalogs.map((catalog) => catalog.id), DEFAULT_CATALOG_ID);
let activeCatalog = catalogs.find((catalog) => catalog.id === history.selectedCatalog);
let pool = new QuestionPool(activeCatalog.questions, history.getUsed(activeCatalog.id));
const game = new Game(pool);
const app = document.querySelector("#app");
const numberFormat = new Intl.NumberFormat("de-DE", { maximumSignificantDigits: 15 });
const solutionFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3 });
const moneyFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

function refreshPool() {
  history.refresh();
  for (const id of history.getUsed(activeCatalog.id)) pool.usedIds.add(id);
}

function startRound() {
  refreshPool();
  game.startRound();
  if (game.round) history.markUsed(activeCatalog.id, [game.round.pair.normal.id, game.round.pair.impostor.id]);
  render();
}

function resetHistory(startImmediately = false) {
  confirmAction("Fragen dieses Katalogs erneut freigeben?", "Nur der Verlauf des ausgewählten Katalogs wird gelöscht. Bekannte Fragen können danach wieder erscheinen. Andere Kataloge bleiben unverändert.", "Verlauf zurücksetzen", () => {
    history.reset(activeCatalog.id);
    pool.reset();
    if (startImmediately) startRound();
    else render();
  });
}

// Nur feste Templates verwenden innerHTML. Namen, Fragen und Antworten werden
// ausschließlich als Text eingefügt, damit auch eingegebene HTML-Zeichen sicher sind.
function setText(selector, text) {
  app.querySelector(selector).textContent = text;
}

function on(selector, event, handler) {
  app.querySelector(selector).addEventListener(event, handler);
}

function showError(message) {
  setText("#error", message);
  const input = app.querySelector("input");
  input?.setAttribute("aria-invalid", "true");
  input?.focus();
}

function wireInputError() {
  on("input", "input", (event) => {
    event.target.removeAttribute("aria-invalid");
    setText("#error", "");
  });
}

function renderSetup() {
  app.innerHTML = `
    <section class="intro"><p class="eyebrow">AB 3 PERSONEN · EIN HANDY</p>
      <h1>Alle schätzen.<br>Eine Frage tanzt<br><span class="accent">aus der Reihe.</span></h1>
      <p class="lede">Findet heraus, wer die andere Frage bekommen hat.</p>
    </section>
    <section class="card catalog-card" aria-labelledby="catalog-title">
      <h2 id="catalog-title">Welche Fragen spielt ihr?</h2>
      <label for="catalog">Fragenkatalog</label><select id="catalog" aria-describedby="catalog-description"></select>
      <p id="catalog-description" class="hint"></p>
      <p id="catalog-count" class="hint"></p>
      <button id="reset-history" class="text-button">Verlauf dieses Katalogs zurücksetzen</button>
    </section>
    <section class="card" aria-labelledby="group-title">
      <div class="section-heading"><h2 id="group-title">Wer spielt mit?</h2><span id="player-count" class="count"></span></div>
      <form id="name-form" novalidate>
        <label for="player-name">Name</label>
        <div class="input-row"><input id="player-name" type="text" placeholder="Zum Beispiel Alex" maxlength="30" autocomplete="off" enterkeyhint="done" aria-describedby="error"><button class="add-button" type="submit" aria-label="Person hinzufügen">+</button></div>
        <p id="error" class="error" role="alert"></p>
      </form>
      <ul id="players" class="players" aria-label="Mitspielende"></ul>
      <p id="minimum" class="hint"></p>
      <button id="start" class="primary wide">Runde starten <span aria-hidden="true">→</span></button>
      <p id="pool-count" class="pool-count"></p>
    </section>
    <section class="how-to" aria-labelledby="how-title"><h2 id="how-title">So spielt ihr</h2>
      <ol><li><span>01</span>Handy herumgeben. Frage geheim lesen und eine Zahl eingeben.</li>
      <li><span>02</span>Frage und Antworten vergleichen. Wer passt nicht dazu?</li>
      <li><span>03</span>Diskutieren und anschließend den Impostor aufdecken.</li></ol>
    </section>
    <p class="session-note">Zwei Kataloge mit je 200 Fragen. Verbrauchte Fragen werden in diesem Browser auch nach dem Schließen gemerkt. Katalog 2 enthält ausschließlich neue Fragen.</p>`;
  const select = app.querySelector("#catalog");
  for (const catalog of catalogs) {
    const option = document.createElement("option");
    option.value = catalog.id;
    option.textContent = catalog.title;
    option.selected = catalog.id === activeCatalog.id;
    select.append(option);
  }
  setText("#catalog-description", activeCatalog.description);
  setText("#catalog-count", `${pool.remaining} von ${activeCatalog.questions.length} Fragen unverbraucht · ${pool.remainingRounds} Runden möglich`);
  app.querySelector("#reset-history").disabled = pool.usedIds.size === 0;
  on("#reset-history", "click", () => resetHistory());
  on("#catalog", "change", (event) => {
    const pendingName = app.querySelector("#player-name").value;
    history.select(event.target.value);
    activeCatalog = catalogs.find((catalog) => catalog.id === event.target.value);
    pool = new QuestionPool(activeCatalog.questions, history.getUsed(activeCatalog.id));
    game.pool = pool;
    render();
    app.querySelector("#player-name").value = pendingName;
    app.querySelector("#catalog").focus();
  });
  setText("#player-count", String(game.players.length));
  const list = app.querySelector("#players");
  game.players.forEach((name, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `${name} entfernen`);
    remove.addEventListener("click", () => {
      game.removePlayer(index);
      render();
      app.querySelector("#player-name").focus();
    });
    item.append(label, remove);
    list.append(item);
  });
  const missing = Math.max(0, 3 - game.players.length);
  setText("#minimum", missing ? `Noch ${missing} ${missing === 1 ? "Person" : "Personen"} hinzufügen, dann geht’s los.` : "Eure Runde ist bereit. Alle spielen auf diesem Handy.");
  app.querySelector("#start").disabled = missing > 0;
  setText("#pool-count", `${pool.remaining} von ${activeCatalog.questions.length} Fragen unverbraucht · ${pool.remainingRounds} Runden möglich`);
  on("#name-form", "submit", (event) => {
    event.preventDefault();
    try {
      game.addPlayer(app.querySelector("#player-name").value);
      render();
      app.querySelector("#player-name").focus();
    } catch (error) { showError(error.message); }
  });
  wireInputError();
  on("#start", "click", () => {
    const pendingName = app.querySelector("#player-name").value.trim();
    if (pendingName) {
      showError("Füge den eingegebenen Namen zuerst mit + hinzu oder leere das Feld.");
      return;
    }
    startRound();
  });
}

function roundHeader(label) {
  return `<div class="round-heading"><p class="eyebrow">${label}</p><button id="abort" class="text-button">Runde beenden</button></div>`;
}

function wireAbort() {
  on("#abort", "click", () => {
    confirmAction("Runde beenden?", "Die bisherigen Antworten werden verworfen. Beide Fragen dieser Runde bleiben verbraucht.", "Runde beenden", () => {
      game.goToSetup();
      render();
    });
  });
}

function renderHandoff() {
  app.innerHTML = `${roundHeader("HANDY WEITERGEBEN")}
    <section class="card secret-card">
      <div class="symbol" aria-hidden="true">↗</div><p class="eyebrow" id="progress"></p>
      <h1>Jetzt bist du dran,<br><span id="player" class="accent"></span>.</h1>
      <p class="lede">Nimm das Handy zu dir. Öffne deine Frage erst, wenn nur du das Display sehen kannst.</p>
      <button id="open" class="primary wide">Meine Frage ansehen</button>
      <p class="hint">Deine Antwort bleibt bis zur Diskussion verborgen.</p>
    </section>`;
  setText("#progress", `SPIELER ${game.round.answers.length + 1} VON ${game.players.length}`);
  setText("#player", game.currentPlayer);
  on("#open", "click", () => { game.openQuestion(); render(); });
  wireAbort();
}

function renderQuestion() {
  app.innerHTML = `${roundHeader("DEINE GEHEIME FRAGE")}
    <section class="card question-card">
      <p id="progress" class="eyebrow"></p><h1 id="question"></h1>
      <form id="answer-form" novalidate>
        <label for="answer">Deine Schätzung</label>
        <input id="answer" class="answer-input" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Deine Zahl" aria-describedby="answer-hint error">
        <p id="answer-hint" class="hint">Nur eine Zahl. Komma oder Punkt sind für Dezimalzahlen möglich.</p>
        <p id="error" class="error" role="alert"></p>
        <button type="submit" class="primary wide">Antwort abgeben <span aria-hidden="true">→</span></button>
      </form>
      <p class="private-note">Danach wird deine Frage verborgen. Gib das Handy erst auf dem nächsten Bildschirm weiter.</p>
    </section>`;
  setText("#progress", `${game.currentPlayer} · ${game.round.answers.length + 1} VON ${game.players.length}`);
  setText("#question", game.currentQuestion);
  on("#answer-form", "submit", (event) => {
    event.preventDefault();
    // Ein veraltetes Formular darf durch einen zweiten Submit keine Antwort abgeben.
    if (game.phase !== "question" || !event.currentTarget.isConnected) return;
    try { game.answer(app.querySelector("#answer").value); render(); }
    catch (error) { showError(error.message); }
  });
  wireInputError();
  wireAbort();
}

function renderResults() {
  const revealed = game.phase === "reveal";
  app.innerHTML = `
    <p class="eyebrow">${revealed ? "DIE AUFLÖSUNG" : "ALLE ANTWORTEN SIND DA"}</p>
    <h1>${revealed ? "Na, richtig getippt?" : "Wer tanzt aus der Reihe?"}</h1>
    <section class="card"><p class="eyebrow">DIE EIGENTLICHE FRAGE</p><h2 id="normal-question" class="result-question"></h2>
      <ul id="answers" class="answers" aria-label="Antworten der Runde"></ul>
    </section>
    <section id="result-action" class="result-action"></section>`;
  setText("#normal-question", game.round.pair.normalQuestion);
  game.players.forEach((name, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    if (revealed && index === game.round.impostor) {
      item.className = "impostor-answer";
      const badge = document.createElement("small");
      badge.textContent = "Impostor";
      label.append(" ", badge);
    }
    const answer = document.createElement("strong");
    answer.textContent = numberFormat.format(game.round.answers[index]);
    item.append(label, answer);
    app.querySelector("#answers").append(item);
  });
  if (!revealed) {
    app.querySelector("#result-action").innerHTML = `<p class="lede">Vergleicht eure Antworten und diskutiert: Wer hatte wohl eine andere Frage?</p><button id="reveal" class="primary wide">Impostor aufdecken</button>`;
    on("#reveal", "click", () => { game.reveal(); render(); });
  } else {
    app.querySelector("#result-action").innerHTML = `<div class="reveal-card"><p class="eyebrow">DER IMPOSTOR WAR</p><h2 id="impostor-name"></h2><p class="hint">Die andere Frage lautete:</p><p id="impostor-question"></p></div>
      <button id="next" class="primary wide">Nächste Runde <span aria-hidden="true">→</span></button>
      <button id="setup" class="secondary wide">Gruppe oder Katalog ändern</button><p id="pool-count" class="pool-count"></p><section id="solutions" class="solutions" aria-label="Lösungen der Wissensfragen"></section>`;
    setText("#impostor-name", game.players[game.round.impostor]);
    setText("#impostor-question", game.round.pair.impostorQuestion);
    setText("#pool-count", `${pool.remaining} unverbrauchte Fragen · ${pool.remainingRounds} Runden möglich`);
    if (game.round.pair.normal.kind === "fact") {
      appendSolution(game.round.pair.normal, "Lösung der eigentlichen Frage");
      appendSolution(game.round.pair.impostor, "Lösung der anderen Frage");
    }
    on("#next", "click", startRound);
    on("#setup", "click", () => { game.goToSetup(); render(); });
  }
}

function renderExhausted() {
  app.innerHTML = `<section class="card secret-card"><div class="symbol" aria-hidden="true">✓</div><p class="eyebrow">PAUSE FÜR DEN FRAGENPOOL</p><h1>Keine passende<br>Kombination mehr.</h1><p id="exhausted-message" class="lede"></p><button id="reset" class="primary wide">Verlauf dieses Katalogs zurücksetzen</button><button id="setup" class="secondary wide">Anderen Katalog wählen</button><p class="hint">Nach dem Zurücksetzen können bekannte Fragen erneut erscheinen.</p></section>`;
  setText("#exhausted-message", pool.remaining
    ? `${pool.remaining} Fragen sind noch unbenutzt, passen aber nicht mehr zusammen. Es wird nichts automatisch wiederholt.`
    : "Alle Fragen dieses Katalogs wurden bereits verwendet. Wählt einen anderen Katalog oder setzt den Verlauf bewusst zurück.");
  on("#reset", "click", () => {
    resetHistory(true);
  });
  on("#setup", "click", () => { game.goToSetup(); render(); });
}

function appendSolution(question, title) {
  const section = document.createElement("section");
  section.className = "solution-card";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = question.text;
  const answer = document.createElement("strong");
  const formatter = question.unit === "Millionen US-Dollar" ? moneyFormat : solutionFormat;
  answer.textContent = `${formatter.format(question.answer.value)} ${question.unit}`;
  const note = document.createElement("p");
  note.className = "hint";
  const source = sources[question.answer.sourceId];
  note.textContent = [question.answer.note, source.note].filter(Boolean).join(" ");
  const link = document.createElement("a");
  link.textContent = `Quelle: ${source.title}`;
  link.href = source.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const checked = document.createElement("p");
  checked.className = "hint";
  checked.textContent = `Quellenprüfung: ${source.checkedAt.split("-").reverse().join(".")}`;
  section.append(heading, text, answer, note, link, checked);
  app.querySelector("#solutions").append(section);
}

function confirmAction(title, message, actionLabel, action) {
  const dialog = document.createElement("dialog");
  dialog.className = "confirm-dialog";
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.setAttribute("aria-describedby", "dialog-description");
  dialog.innerHTML = `<h2 id="dialog-title"></h2><p id="dialog-description"></p><form method="dialog"><button class="secondary wide" value="cancel" autofocus>Abbrechen</button><button id="confirm" class="primary wide" value="confirm"></button></form>`;
  dialog.querySelector("h2").textContent = title;
  dialog.querySelector("p").textContent = message;
  dialog.querySelector("#confirm").textContent = actionLabel;
  document.body.append(dialog);
  dialog.addEventListener("close", () => {
    const confirmed = dialog.returnValue === "confirm";
    dialog.remove();
    if (confirmed) action();
  }, { once: true });
  dialog.showModal();
}

function render() {
  if (["setup", "reveal", "exhausted"].includes(game.phase)) refreshPool();
  if (game.phase === "setup") renderSetup();
  else if (game.phase === "handoff") renderHandoff();
  else if (game.phase === "question") renderQuestion();
  else if (["discussion", "reveal"].includes(game.phase)) renderResults();
  else renderExhausted();
  const storageNotice = document.querySelector("#storage-notice");
  storageNotice.textContent = history.warning;
  storageNotice.hidden = !history.warning;
  // Neue Ansicht wird angesagt, die Tastatur geht auf dem Übergabeschirm zu.
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

render();
