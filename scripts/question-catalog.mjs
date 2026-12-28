import { mkdir, writeFile } from "node:fs/promises";
import { catalogs, allQuestions } from "../js/catalogs.js";
import { sources } from "../js/sources.js";

const number = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
const cell = (value) => String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
const lines = ["# Fragenkataloge · zahl.stapler", "",
  `**${allQuestions.length} unterschiedliche Einzelfragen in zwei getrennt spielbaren Katalogen.** Keine festen Paare. Diese Übersicht enthält Spoiler und gehört nicht zum Übergabeablauf des Spiels.`, "",
  "Automatisch aus den App-Daten erzeugt mit `node scripts/question-catalog.mjs`. Quellenprüfungen stehen bei den jeweiligen Quellen. Die App ruft diese beim Spielen nicht automatisch ab.", ""];
for (const catalog of catalogs) {
  const personal = catalog.questions.filter((q) => q.kind === "personal");
  const facts = catalog.questions.filter((q) => q.kind === "fact");
  lines.push(`## ${catalog.title}`, "", `${catalog.description} Katalogkennung: \`${catalog.id}\`.`, "",
    `### Persönliche Fragen (${personal.length})`, "",
    "Orientierungswerte dienen ausschließlich der Paarbildung. Sie sind weder richtige Antworten noch gemessene Bevölkerungsdurchschnitte. Individuelle Antworten können stark abweichen.", "",
    "| ID | Frage | Orientierung für die Paarbildung |", "| --- | --- | --- |");
  for (const q of personal) lines.push(`| ${q.id} | ${cell(q.text)} | ${number.format(q.referenceValue)} ${cell(q.unit)} |`);
  lines.push("", `### Wissensfragen (${facts.length})`, "",
    "Antworten gelten in der Einheit und für die Bezugsgröße der Frage. Biologische Werte und viele Messwerte sind Näherungen. Zeitabhängige Angaben gelten für den genannten Datenstand. Lösungen und Quellen erscheinen erst nach der Impostor-Auflösung.", "",
    "| ID | Frage | Geprüfte Antwort | Quelle | Erläuterung |", "| --- | --- | --- | --- | --- |");
  for (const q of facts) {
    const source = sources[q.answer.sourceId];
    if (!source) throw new Error(`Quelle fehlt: ${q.id}`);
    lines.push(`| ${q.id} | ${cell(q.text)} | ${number.format(q.answer.value)} ${cell(q.unit)} | [${cell(source.title)}](${source.url}) | ${cell(q.answer.note)} |`);
  }
  lines.push("");
}
lines.push("## Quellenhinweise", "");
for (const [id, source] of Object.entries(sources)) {
  lines.push(`- **${id}**: [${source.title}](${source.url}) · geprüft ${source.checkedAt}${source.note ? `. ${source.note}` : "."}`);
}
lines.push("");
await mkdir(new URL("../docs/", import.meta.url), { recursive: true });
await writeFile(new URL("../docs/questions.md", import.meta.url), lines.join("\n"), "utf8");
console.log(`Fragenkataloge erzeugt: ${allQuestions.length} Fragen, ${allQuestions.filter((q) => q.kind === "fact").length} belegte Antworten.`);
