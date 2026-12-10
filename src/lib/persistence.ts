import type { TestResult } from "@/lib/typing";

const HISTORY_KEY = "YTC-history";
const THEME_KEY = "YTC-theme";
const SOUND_KEY = "YTC-sound";
const FONT_SIZE_KEY = "YTC-font-size";
const STORAGE_EVENT = "YTC-storage";

export function subscribeToStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function notifyStorageChange(): void {
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function getHistorySnapshot(): string {
  try {
    return window.localStorage.getItem(HISTORY_KEY) ?? "[]";
  } catch (error) {
    console.error("Unable to read typing history from local storage.", error);
    return "[]";
  }
}

function isTestResult(value: unknown): value is TestResult {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<TestResult>;
  return (
    typeof result.id === "string" &&
    (result.mode === "time" ||
      result.mode === "words" ||
      result.mode === "custom" ||
      result.mode === "paragraph") &&
    typeof result.wpm === "number" &&
    typeof result.rawWpm === "number" &&
    typeof result.accuracy === "number" &&
    typeof result.cpm === "number" &&
    typeof result.correctChars === "number" &&
    typeof result.incorrectChars === "number" &&
    typeof result.elapsedSeconds === "number" &&
    typeof result.date === "string" &&
    Array.isArray(result.samples) &&
    result.samples.every(
      (sample) =>
        sample !== null &&
        typeof sample === "object" &&
        typeof sample.time === "number" &&
        typeof sample.wpm === "number",
    )
  );
}

export function parseHistorySnapshot(serialized: string): TestResult[] {
  try {
    const parsed: unknown = JSON.parse(serialized);
    if (Array.isArray(parsed) && parsed.every(isTestResult)) return parsed;
    console.error("Ignoring invalid typing history in local storage.");
    return [];
  } catch (error) {
    console.error("Unable to parse typing history from local storage.", error);
    return [];
  }
}

export function getHistory(): TestResult[] {
  return parseHistorySnapshot(getHistorySnapshot());
}

export function saveResult(result: TestResult): void {
  try {
    const history = getHistory();
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify([result, ...history].slice(0, 50)),
    );
    notifyStorageChange();
  } catch (error) {
    console.error("Unable to save the typing test result.", error);
  }
}

export function getPreference(key: "theme" | "sound" | "fontSize"): string | null {
  const storageKey =
    key === "theme" ? THEME_KEY : key === "sound" ? SOUND_KEY : FONT_SIZE_KEY;
  try {
    return window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error(`Unable to read the ${key} preference.`, error);
    return null;
  }
}

export function savePreference(key: "theme" | "sound" | "fontSize", value: string): void {
  const storageKey =
    key === "theme" ? THEME_KEY : key === "sound" ? SOUND_KEY : FONT_SIZE_KEY;
  try {
    window.localStorage.setItem(storageKey, value);
    notifyStorageChange();
  } catch (error) {
    console.error(`Unable to save the ${key} preference.`, error);
  }
}

export function getBestWpm(): number {
  return Math.max(0, ...getHistory().map((result) => result.wpm));
}
