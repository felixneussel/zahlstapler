// Die Zahl in der jeweils abgefragten Einheit darf höchstens Faktor 4 abweichen.
// Persönliche Referenzwerte sind redaktionelle Schätzungen, keine Lösungen.
export const MAX_SCALE_RATIO = 4;

export function areCompatible(first, second) {
  return first.id !== second.id && first.kind === second.kind
    && Math.max(first.referenceValue, second.referenceValue)
      / Math.min(first.referenceValue, second.referenceValue) <= MAX_SCALE_RATIO;
}

function sortedQuestions(questions) {
  return [...questions].sort((a, b) => a.kind.localeCompare(b.kind)
    || a.referenceValue - b.referenceValue || a.id.localeCompare(b.id));
}

// In jeder nach Größenordnung sortierten Art ist das Paaren benachbarter
// kompatibler Einträge optimal: Passt der kleinste nicht zum nächsten, passt er
// zu keinem späteren. Sonst kann man beide paaren, ohne mögliche Runden zu verlieren.
// Diese Eigenschaft setzt genau die Art-/Faktor-Regel oben voraus.
function maximumRounds(sorted, skipA = -1, skipB = -1) {
  let pending = null;
  let rounds = 0;
  for (let index = 0; index < sorted.length; index++) {
    if (index === skipA || index === skipB) continue;
    const question = sorted[index];
    if (pending && areCompatible(pending, question)) {
      rounds++;
      pending = null;
    } else {
      pending = question;
    }
  }
  return rounds;
}

// Auswahl und Historie bleiben unabhängig von der Oberfläche. Später lassen
// sich einzelne usedIds laden/speichern. Beide Rollen verbrauchen jeweils eine ID.
export class QuestionPool {
  constructor(questions, usedIds = [], random = Math.random) {
    const ids = new Set();
    const texts = new Set();
    for (const question of questions) {
      const text = typeof question.text === "string" ? question.text.trim().toLocaleLowerCase("de") : "";
      if (!question.id || ids.has(question.id) || !text || texts.has(text)
        || !["personal", "fact"].includes(question.kind)
        || !Number.isFinite(question.referenceValue) || question.referenceValue <= 0
        || !question.unit || !question.category
        || (question.kind === "fact" && (!question.answer
          || question.answer.value !== question.referenceValue || !question.answer.sourceId))) {
        throw new Error("Fragen brauchen eindeutige IDs und Texte, eine Art, Einheit, Kategorie und positive Größenordnung. Wissensfragen brauchen eine belegte Antwort.");
      }
      ids.add(question.id);
      texts.add(text);
    }
    this.questions = sortedQuestions(questions);
    this.usedIds = new Set(usedIds);
    this.random = random;
  }

  get available() {
    return this.questions.filter((question) => !this.usedIds.has(question.id));
  }

  get remaining() {
    return this.available.length;
  }

  get remainingRounds() {
    return maximumRounds(this.available);
  }

  draw() {
    const available = this.available;
    const rounds = maximumRounds(available);
    if (!rounds) return null;
    const pairs = [];
    for (let first = 0; first < available.length; first++) {
      for (let second = first + 1; second < available.length; second++) {
        if (areCompatible(available[first], available[second])
          && maximumRounds(available, first, second) === rounds - 1) {
          pairs.push([available[first], available[second]]);
        }
      }
    }
    // Zufällige Partner und zufällige Rollen. Nur Kombinationen zulassen, die
    // die maximal verbleibende Rundenzahl erhalten, damit keine Fragen stranden.
    const chosen = pairs[Math.floor(this.random() * pairs.length)];
    const [normal, impostor] = this.random() < 0.5 ? chosen : [chosen[1], chosen[0]];
    this.usedIds.add(normal.id);
    this.usedIds.add(impostor.id);
    return {
      id: `${normal.id}|${impostor.id}`,
      normal,
      impostor,
      normalQuestion: normal.text,
      impostorQuestion: impostor.text,
    };
  }

  reset() {
    this.usedIds.clear();
  }
}
