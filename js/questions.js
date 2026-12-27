import { personalQuestions } from "./personal-questions.js";
import { factQuestions } from "./fact-questions.js";

// Einzelne Fragen mit stabilen IDs, keine festen Paare.
export const questions = [...personalQuestions, ...factQuestions];
