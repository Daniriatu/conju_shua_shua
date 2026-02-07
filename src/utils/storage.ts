const STORAGE_KEY = "verbo_progress";

export interface MistakeRecord {
  verb: string;
  tenseTag: string;
}

interface UserProgress {
  remembered: string[];
  forgotten: MistakeRecord[];
}

// Helper to migrate or parse
const parseProgress = (raw: string): UserProgress => {
  try {
    const data = JSON.parse(raw);
    // Simple migration check: if forgotten contains strings, map them to a default (e.g., Presente) or clear them
    if (
      data.forgotten &&
      data.forgotten.length > 0 &&
      typeof data.forgotten[0] === "string"
    ) {
      // Legacy data: assume Presente for now or convert
      data.forgotten = (data.forgotten as unknown as string[]).map((v) => ({
        verb: v,
        tenseTag: "Presente",
      }));
    }
    return {
      remembered: Array.isArray(data.remembered) ? data.remembered : [],
      forgotten: Array.isArray(data.forgotten) ? data.forgotten : [],
    };
  } catch (e) {
    return { remembered: [], forgotten: [] };
  }
};

export const getProgress = (): UserProgress => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { remembered: [], forgotten: [] };
  return parseProgress(raw);
};

export const saveProgress = (
  verb: string,
  tenseTag: string,
  status: "remembered" | "forgotten",
) => {
  const current = getProgress();

  // Logic:
  // If Remembered: Add verb to remembered list (mastery of verb concept? or specific tense? User said "remembered words", let's keep it generally verb-based for now or should it be granular too?
  // If we swipe right on a mistake card, we want to remove THAT specific mistake.

  if (status === "remembered") {
    // Add to remembered list (unique verbs)
    if (!current.remembered.includes(verb)) {
      current.remembered.push(verb);
    }
    // Remove specific mistake record
    removeFromForgotten(verb, tenseTag);
    return; // removeFromForgotten handles saving
  }

  if (status === "forgotten") {
    // Add to forgotten list if not exists
    const exists = current.forgotten.some(
      (r) => r.verb === verb && r.tenseTag === tenseTag,
    );
    if (!exists) {
      current.forgotten.push({ verb, tenseTag });
    }
    // Should we remove from remembered? Maybe.
    const remIndex = current.remembered.indexOf(verb);
    if (remIndex > -1) current.remembered.splice(remIndex, 1);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
};

export const getForgottenMistakes = (): MistakeRecord[] => {
  return getProgress().forgotten;
};

export const removeFromForgotten = (verb: string, tenseTag: string) => {
  const current = getProgress();
  const index = current.forgotten.findIndex(
    (r) => r.verb === verb && r.tenseTag === tenseTag,
  );
  if (index > -1) {
    current.forgotten.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  }
};
