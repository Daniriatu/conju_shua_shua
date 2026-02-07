export interface Verb {
  infinitive: string;
  infinitive_en: string; // inferred from typical structure, optional
  meaning_cn: string;
  level: string; // "A1", "A2", "B1", "B2", etc.
  tags: string[];
  moods: Moods;
}

export interface Moods {
  [mood: string]: {
    [tense: string]: Conjugation[];
  };
}

export interface Conjugation {
  pr: string; // Pronoun (e.g., "yo", "tú")
  c: string[]; // Conjugations (array of variants, usually take index 0)
}

export interface TenseConfig {
  category: "past" | "present" | "future";
  name: string; // Display name (e.g., "现在时")
  tag: string; // ID (e.g., "Presente")
  jsonMood: string; // JSON key
  jsonTense: string; // JSON key
  color: string;
  desc: string;
  rule: string;
}

export interface CardData {
  id: string;
  verb: string;
  pronoun: string;
  tense: string;
  tenseTag: string; // ID from TenseConfig
  answer: string;
  definition: string;
  conjugations: Conjugation[];
}

export type Level = "A1" | "A2" | "B1" | "B2";

export type Regularity = "regular" | "irregular" | "all";
