import { questions as originalQuestions } from "./questions.js";
import { newPersonalQuestions } from "./new-personal-questions.js";
import { newFactQuestions } from "./new-fact-questions.js";

export const DEFAULT_CATALOG_ID = "fresh-2026-12";
export const catalogs = [
  { id: "original", title: "Katalog 1 · Die bisherigen Fragen", description: "120 persönliche Fragen und 80 Wissensfragen aus der ersten Version.", questions: originalQuestions },
  { id: "fresh-2026-12", title: "Katalog 2 · Frische Fragen", description: "100 neue persönliche Fragen und 100 neue Wissensfragen. Keine Fragen aus Katalog 1.", questions: [...newPersonalQuestions, ...newFactQuestions] },
];

export const allQuestions = catalogs.flatMap((catalog) => catalog.questions);
