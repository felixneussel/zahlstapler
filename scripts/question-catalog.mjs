import { mkdir, writeFile } from "node:fs/promises";
import { questions } from "../js/questions.js";
import { sources } from "../js/sources.js";

const number = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
const cell = (value) => String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
const personal = questions.filter((question) => question.kind === "personal");
const facts = questions.filter((question) => question.kind === "fact");
const lines = [
  "# Fragenkatalog · Ungefähr Sotunalsob-er",
  "",
  `**${questions.length} Einzelfragen: ${personal.length} persönlich, ${facts.length} Wissen.** Keine festen Paare. Dieser Katalog enthält Spoiler und gehört nicht zum Übergabeablauf des Spiels.`,
  "",
  "Automatisch aus den App-Daten erzeugt mit `node scripts/question-catalog.mjs`. Redaktionelle Quellenprüfung: 27.12.2026. Die App ruft diese Quellen beim Spielen nicht automatisch ab.",
  "",
  "## Persönliche Fragen",
  "",
  "Die Orientierungswerte dienen ausschließlich der Paarbildung. Sie sind weder richtige Antworten noch gemessene Bevölkerungsdurchschnitte. Individuelle Antworten können stark abweichen.",
  "",
  "| ID | Frage | Orientierung für die Paarbildung |",
  "| --- | --- | --- |",
];
for (const question of personal) {
  lines.push(`| ${question.id} | ${cell(question.text)} | ${number.format(question.referenceValue)} ${cell(question.unit)} |`);
}
lines.push("", "## Wissensfragen", "",
  "Antworten gelten in der Einheit und für die Bezugsgröße der Frage. Biologische Werte und viele Messwerte sind Näherungen. Zeitabhängige Angaben sind auf den ausdrücklich genannten Datenstand festgelegt. Die App zeigt Lösungen und Quellen erst nach der Impostor-Auflösung.", "",
  "| ID | Frage | Geprüfte Antwort | Quelle | Erläuterung |",
  "| --- | --- | --- | --- | --- |");
for (const question of facts) {
  const source = sources[question.answer.sourceId];
  if (!source) throw new Error(`Quelle fehlt: ${question.id}`);
  lines.push(`| ${question.id} | ${cell(question.text)} | ${number.format(question.answer.value)} ${cell(question.unit)} | [${cell(source.title)}](${source.url}) | ${cell(question.answer.note)} |`);
}
lines.push("", "## Quellenhinweise", "");
for (const [id, source] of Object.entries(sources)) {
  lines.push(`- **${id}**: [${source.title}](${source.url}) · geprüft ${source.checkedAt}${source.note ? `. ${source.note}` : "."}`);
}
lines.push("");
await mkdir(new URL("../docs/", import.meta.url), { recursive: true });
await writeFile(new URL("../docs/questions.md", import.meta.url), lines.join("\n"), "utf8");
console.log(`Fragenkatalog erzeugt: ${questions.length} Fragen, ${facts.length} belegte Antworten.`);
