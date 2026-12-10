export type TestMode = "time" | "words" | "custom" | "paragraph";

export type TestResult = {
  id: string;
  mode: TestMode;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  cpm: number;
  correctChars: number;
  incorrectChars: number;
  elapsedSeconds: number;
  date: string;
  samples: { time: number; wpm: number }[];
};

export const WORD_BANK = [
  "the", "quick", "bright", "quiet", "small", "world", "people", "never",
  "light", "think", "while", "place", "water", "found", "under", "great",
  "house", "write", "every", "sound", "early", "green", "change", "again",
  "learn", "focus", "between", "simple", "create", "moment", "better", "enough",
  "careful", "morning", "future", "window", "wonder", "design", "friendly", "always",
  "around", "answer", "follow", "little", "almost", "across", "steady", "practice",
  "calm", "fresh", "clear", "move", "build", "story", "open", "space",
];

export const PRACTICE_TEXTS = {
  Beginner:
    "The sun is warm. I can see a bird in the tree. It sings a soft song. We take our time and enjoy the day.",
  Intermediate:
    "Good typing is built one careful keystroke at a time. Stay relaxed, look ahead, and let your hands find a steady rhythm.",
  Advanced:
    "Precision is a quiet advantage: consistent technique reduces friction, preserves focus, and makes difficult work feel manageable.",
  Programming:
    "const greet = (name) => `Hello, ${name}!`;\n\nfunction add(a, b) {\n  return a + b;\n}",
  "Common English Words":
    "the be to of and a in that have I it for not on with he as you do at this but his by from they we say her she or an will my one all",
  "Paragraph Practice":
    "A thoughtful routine makes room for progress. Set a small goal, give it your attention, and notice how each focused minute adds up. Consistency matters more than speed at the beginning.",
} as const;

export type PracticeCategory = keyof typeof PRACTICE_TEXTS;

export const PARAGRAPHS = [
  "A good idea often begins with a simple question. Give yourself the time to explore it, follow the details, and enjoy the small discoveries along the way.",
  "On a clear morning, the neighborhood slowly wakes. A door opens, a kettle starts to sing, and the first light reaches across the quiet street.",
  "Strong habits are built through steady practice. Focus on the next small step, stay curious when something feels difficult, and keep moving at a comfortable pace.",
];

export function makeWordPrompt(count: number): string {
  return Array.from({ length: count }, () =>
    WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)],
  ).join(" ");
}

export function makeParagraphPrompt(): string {
  return PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
}

export function calculateStats(text: string, typed: string, elapsedSeconds: number) {
  let correctChars = 0;
  let incorrectChars = 0;

  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === text[index]) correctChars += 1;
    else incorrectChars += 1;
  }

  const minutes = elapsedSeconds / 60;
  const wpm = minutes > 0 ? Math.round(correctChars / 5 / minutes) : 0;
  const rawWpm = minutes > 0 ? Math.round(typed.length / 5 / minutes) : 0;
  const accuracy =
    correctChars + incorrectChars > 0
      ? Math.round((correctChars / (correctChars + incorrectChars)) * 100)
      : 100;

  return {
    wpm,
    rawWpm,
    accuracy,
    cpm: minutes > 0 ? Math.round(correctChars / minutes) : 0,
    correctChars,
    incorrectChars,
  };
}
