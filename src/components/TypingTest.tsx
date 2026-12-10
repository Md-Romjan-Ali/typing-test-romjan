"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiCheck,
  FiClock,
  FiCommand,
  FiRefreshCw,
  FiTarget,
  FiType,
  FiVolume2,
  FiVolumeX,
  FiZap,
} from "react-icons/fi";
import {
  getBestWpm,
  getPreference,
  savePreference,
  saveResult,
  subscribeToStorage,
} from "@/lib/persistence";
import {
  calculateStats,
  makeParagraphPrompt,
  makeWordPrompt,
  PRACTICE_TEXTS,
  type PracticeCategory,
  type TestMode,
  type TestResult,
  WORD_BANK,
} from "@/lib/typing";

type TypingTestProps = {
  practiceCategory?: PracticeCategory;
};

const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const TYPING_FONT_SIZES = [16, 18, 20, 24] as const;
const FIXED_START_PROMPT = Array.from(
  { length: 250 },
  (_, index) => WORD_BANK[index % WORD_BANK.length],
).join(" ");

function makeInitialPrompt(category?: PracticeCategory): string {
  return category ? PRACTICE_TEXTS[category] : FIXED_START_PROMPT;
}

function getTypingFontSize(): number {
  const preference = Number(getPreference("fontSize"));
  return TYPING_FONT_SIZES.find((size) => size === preference) ?? 18;
}

export default function TypingTest({ practiceCategory }: TypingTestProps) {
  const router = useRouter();
  const [mode, setMode] = useState<TestMode>(practiceCategory ? "paragraph" : "time");
  const [duration, setDuration] = useState(30);
  const [wordLimit, setWordLimit] = useState(25);
  const [customText, setCustomText] = useState("");
  const [prompt, setPrompt] = useState(() => makeInitialPrompt(practiceCategory));
  const [typed, setTyped] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [activeKey, setActiveKey] = useState("");
  const sound =
    useSyncExternalStore(
      subscribeToStorage,
      () => (getPreference("sound") === "on" ? "on" : "off"),
      () => "off",
    ) === "on";
  const typingFontSize = useSyncExternalStore(
    subscribeToStorage,
    getTypingFontSize,
    () => 18,
  );
  const bestWpm = useSyncExternalStore(subscribeToStorage, getBestWpm, () => 0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const startAtRef = useRef<number | null>(null);
  const typedRef = useRef("");
  const promptRef = useRef(prompt);
  const samplesRef = useRef<{ time: number; wpm: number }[]>([]);
  const completedRef = useRef(false);
  const restartArmedRef = useRef(false);
  const lastSampleRef = useRef(0);
  const activeKeyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stats = useMemo(() => calculateStats(prompt, typed, elapsed), [prompt, typed, elapsed]);

  useEffect(() => {
    promptRef.current = prompt;
  }, [prompt]);

  const finishTest = useCallback(
    (finalTyped: string, elapsedSeconds: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setCompleted(true);
      setElapsed(elapsedSeconds);
      const finalStats = calculateStats(promptRef.current, finalTyped, elapsedSeconds);
      const result: TestResult = {
        id: `${Date.now()}`,
        mode,
        ...finalStats,
        elapsedSeconds: Math.round(elapsedSeconds * 10) / 10,
        date: new Date().toISOString(),
        samples: [
          ...samplesRef.current,
          { time: elapsedSeconds, wpm: finalStats.wpm },
        ],
      };
      saveResult(result);
      router.push("/result");
    },
    [mode, router],
  );

  useEffect(() => {
    if (!started || completed || startAtRef.current === null) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      const seconds = Math.max(0, (now - (startAtRef.current ?? now)) / 1000);
      setElapsed(seconds);

      if (Math.floor(seconds) >= lastSampleRef.current + 5) {
        lastSampleRef.current = Math.floor(seconds / 5) * 5;
        const sample = calculateStats(promptRef.current, typedRef.current, seconds);
        const nextSamples = [...samplesRef.current, { time: seconds, wpm: sample.wpm }];
        samplesRef.current = nextSamples;
      }

      if (mode === "time" && seconds >= duration) {
        finishTest(typedRef.current, duration);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [completed, duration, finishTest, mode, started]);

  useEffect(
    () => () => {
      if (activeKeyTimeoutRef.current) clearTimeout(activeKeyTimeoutRef.current);
    },
    [],
  );

  const resetTest = useCallback(
    (nextPrompt?: string, nextMode?: TestMode, focusInput = false) => {
      const chosenMode = nextMode ?? mode;
      const chosenPrompt =
        nextPrompt ??
        (practiceCategory && chosenMode === "paragraph"
          ? PRACTICE_TEXTS[practiceCategory]
          : chosenMode === "time"
            ? makeWordPrompt(250)
            : chosenMode === "words"
              ? makeWordPrompt(wordLimit)
              : chosenMode === "paragraph"
                ? makeParagraphPrompt()
                : customText.trim());
      completedRef.current = false;
      startAtRef.current = null;
      typedRef.current = "";
      samplesRef.current = [];
      lastSampleRef.current = 0;
      promptRef.current = chosenPrompt;
      setPrompt(chosenPrompt);
      setTyped("");
      setElapsed(0);
      setStarted(false);
      setCompleted(false);
      if (focusInput) window.requestAnimationFrame(() => inputRef.current?.focus());
    },
    [customText, mode, practiceCategory, wordLimit],
  );

  const selectMode = (nextMode: TestMode) => {
    setMode(nextMode);
    const nextPrompt =
      nextMode === "time"
        ? makeWordPrompt(250)
        : nextMode === "words"
          ? makeWordPrompt(wordLimit)
          : nextMode === "paragraph"
            ? makeParagraphPrompt()
            : customText.trim();
    resetTest(nextPrompt, nextMode);
  };

  const handleTyping = (value: string) => {
    if (completedRef.current || prompt.length === 0) return;
    if (startAtRef.current === null && value.length > 0) {
      startAtRef.current = Date.now();
      setStarted(true);
    }

    typedRef.current = value;
    setTyped(value);
    if (mode !== "time" && value.length >= prompt.length) {
      const seconds = Math.max(0.1, (Date.now() - (startAtRef.current ?? Date.now())) / 1000);
      finishTest(value, seconds);
    }
  };

  const playSound = (key: string) => {
    setActiveKey(key.toLowerCase());
    if (activeKeyTimeoutRef.current) clearTimeout(activeKeyTimeoutRef.current);
    activeKeyTimeoutRef.current = setTimeout(() => setActiveKey(""), 180);
    if (!sound) return;
    const AudioContextConstructor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    const audio = new AudioContextConstructor();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = 620;
    gain.gain.setValueAtTime(0.025, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.045);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.045);
    oscillator.onended = () => void audio.close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      restartArmedRef.current = true;
      window.setTimeout(() => {
        restartArmedRef.current = false;
      }, 1200);
      return;
    }
    if (event.key === "Enter" && restartArmedRef.current) {
      event.preventDefault();
      restartArmedRef.current = false;
      resetTest(undefined, undefined, true);
      return;
    }
    if (event.key === "Enter" && !promptRef.current.includes("\n")) event.preventDefault();
    if (event.key.length === 1) playSound(event.key);
  };

  const toggleSound = () => {
    savePreference("sound", sound ? "off" : "on");
  };

  const remaining = mode === "time" ? Math.max(0, duration - Math.floor(elapsed)) : null;
  const progress =
    mode === "time"
      ? Math.min(100, (elapsed / duration) * 100)
      : prompt.length > 0
        ? Math.min(100, (typed.length / prompt.length) * 100)
        : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="mb-9 text-center">
          <div className="eyebrow"><span className="status-dot" /> Developed By --Md. Romjan Ali</div>
          <h1 className="page-title mt-4">
            <span className="accent-text">Youth Trining </span>
            Center
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
            A focused typing test to help you build speed, accuracy, and confidence — one YTC at a time.
          </p>
        </div>

        <section className="surface-panel overflow-hidden" aria-label="Typing speed test">
          <div className="flex flex-col gap-5 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Test mode">
              {([
                ["time", "Time"],
                ["words", "Words"],
                ["custom", "Custom"],
                ["paragraph", "Paragraph"],
              ] as [TestMode, string][]).map(([value, label]) => (
                <button
                  type="button"
                  className={`mode-button ${mode === value ? "mode-button-active" : ""}`}
                  onClick={() => selectMode(value)}
                  key={value}
                  aria-pressed={mode === value}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {mode === "time" && (
                <label className="select-label">
                  <FiClock aria-hidden="true" />
                  <span className="sr-only">Test duration</span>
                  <select
                    className="select-control"
                    value={duration}
                    onChange={(event) => {
                      setDuration(Number(event.target.value));
                      resetTest(makeWordPrompt(250), "time");
                    }}
                    aria-label="Test duration"
                  >
                    {[15, 30, 60, 120].map((value) => <option key={value} value={value}>{value}s</option>)}
                  </select>
                </label>
              )}
              {mode === "words" && (
                <label className="select-label">
                  <FiTarget aria-hidden="true" />
                  <span className="sr-only">Word count</span>
                  <select
                    className="select-control"
                    value={wordLimit}
                    onChange={(event) => {
                      const count = Number(event.target.value);
                      setWordLimit(count);
                      resetTest(makeWordPrompt(count), "words");
                    }}
                    aria-label="Word count"
                  >
                    {[10, 25, 50, 100].map((value) => <option key={value} value={value}>{value} words</option>)}
                  </select>
                </label>
              )}
              <label className="select-label">
                <FiType aria-hidden="true" />
                <span className="sr-only">Typing text size</span>
                <select
                  className="select-control"
                  value={typingFontSize}
                  onChange={(event) => savePreference("fontSize", event.target.value)}
                  aria-label="Typing text size"
                >
                  {TYPING_FONT_SIZES.map((size) => (
                    <option key={size} value={size}>{size}px</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={toggleSound}
                className="icon-button"
                aria-label={sound ? "Turn typing sound off" : "Turn typing sound on"}
                title={sound ? "Sound on" : "Sound off"}
              >
                {sound ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => resetTest(undefined, undefined, true)}
                aria-label="Restart test"
                title="Restart test"
              >
                <FiRefreshCw aria-hidden="true" />
              </button>
            </div>
          </div>

          {mode === "custom" && (
            <div className="border-b border-line px-5 py-4 sm:px-7">
              <label className="field-label" htmlFor="custom-text">Your text</label>
              <textarea
                id="custom-text"
                className="custom-input mt-2"
                rows={3}
                maxLength={1000}
                value={customText}
                disabled={started}
                onChange={(event) => {
                  setCustomText(event.target.value);
                  if (!started) resetTest(event.target.value.trim(), "custom");
                }}
                placeholder="Paste or write a short passage to practice..."
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 px-5 pt-6 sm:grid-cols-4 sm:px-7">
            <Stat label={mode === "time" ? "Time left" : "Elapsed"} value={mode === "time" ? `${remaining}s` : `${elapsed.toFixed(1)}s`} highlight />
            <Stat label="WPM" value={stats.wpm} />
            <Stat label="Accuracy" value={`${stats.accuracy}%`} />
            <Stat label="Best WPM" value={bestWpm || "—"} />
          </div>

          <div className="px-5 pb-4 pt-6 sm:px-7">
            {mode === "custom" && !prompt && (
              <p className="mb-3 text-center text-sm text-muted">Add your text above to begin a custom test.</p>
            )}
            <div
              className={`typing-area ${started ? "typing-area-active" : ""}`}
              onClick={() => inputRef.current?.focus()}
            >
              <div className="prompt-text" style={{ fontSize: `${typingFontSize}px` }} aria-hidden="true">
                {Array.from(prompt).map((character, index) => {
                  const status =
                    index < typed.length
                      ? typed[index] === character
                        ? "char-correct"
                        : "char-incorrect"
                      : "char-pending";
                  return (
                    <span className={status} key={`${index}-${character}`}>
                      {index === typed.length && <i className="typing-caret" />}
                      {character}
                    </span>
                  );
                })}
                {typed.length >= prompt.length && <i className="typing-caret" />}
              </div>
              <textarea
                ref={inputRef}
                className="typing-capture"
                value={typed}
                onChange={(event) => handleTyping(event.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={(event) => event.preventDefault()}
                aria-label="Type the displayed text here"
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                disabled={completed || prompt.length === 0}
              />
              {!started && prompt.length > 0 && (
                <div className="typing-hint"><FiZap aria-hidden="true" /> Click here or start typing</div>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 text-xs text-muted">
              <span>{mode === "time" ? "The clock starts with your first YTC." : `${typed.length} / ${prompt.length} characters`}</span>
              <span>Tab + Enter to restart</span>
            </div>
            <div className="progress-track mt-4" aria-label="Test progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="border-t border-line px-5 py-5 sm:px-7">
            <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-muted">
              <span>Keyboard layout</span>
              <span>QWERTY · US English</span>
            </div>
            <div className="keyboard" aria-hidden="true">
              {KEY_ROWS.map((row, rowIndex) => (
                <div className="keyboard-row" key={row}>
                  {Array.from(row).map((key) => (
                    <span
                      className={`keyboard-key ${activeKey === key ? "keyboard-key-active" : ""}`}
                      key={key}
                    >
                      {key}
                    </span>
                  ))}
                  {rowIndex === 2 && <span className="keyboard-key keyboard-key-wide">shift</span>}
                </div>
              ))}
              <div className="keyboard-row"><span className="keyboard-key keyboard-key-space">space</span></div>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <SmallMetric icon={<FiCheck />} label="Correct" value={stats.correctChars} />
          <SmallMetric icon={<FiZap />} label="Incorrect" value={stats.incorrectChars} />
          <SmallMetric icon={<FiCommand />} label="CPM" value={stats.cpm} />
          <SmallMetric icon={<FiTarget />} label="Progress" value={`${Math.round(progress)}%`} />
        </div>
      </motion.div>
    </div>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className="stat-cell">
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${highlight ? "text-cyan-400" : ""}`}>{value}</div>
    </div>
  );
}

function SmallMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return (
    <div className="small-metric">
      <div className="mb-1 flex items-center justify-center gap-1.5 text-muted">
        <span className="text-cyan-400">{icon}</span>{label}
      </div>
      <strong>{value}</strong>
    </div>
  );
}
