"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowLeft, FiCheck, FiCopy, FiShare2 } from "react-icons/fi";
import {
  getHistorySnapshot,
  parseHistorySnapshot,
  subscribeToStorage,
} from "@/lib/persistence";
import type { TestResult } from "@/lib/typing";

export default function ResultPage() {
  const historyJson = useSyncExternalStore(subscribeToStorage, getHistorySnapshot, () => "[]");
  const history = useMemo(() => parseHistorySnapshot(historyJson), [historyJson]);
  const result: TestResult | null = history[0] ?? null;
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const chartPoints = useMemo(() => {
    if (!result?.samples.length) return "";
    const maxWpm = Math.max(20, ...result.samples.map((sample) => sample.wpm));
    const maxTime = Math.max(1, ...result.samples.map((sample) => sample.time));
    return result.samples
      .map((sample) => {
        const x =
          result.samples.length === 1
            ? 50
            : Math.min(100, (sample.time / maxTime) * 100);
        const y = 90 - (sample.wpm / maxWpm) * 75;
        return `${x},${y}`;
      })
      .join(" ");
  }, [result]);

  const summary = result
    ? `I typed ${result.wpm} WPM with ${result.accuracy}% accuracy on Keystroke.`
    : "";

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const shareSummary = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "My typing test result", text: summary });
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") setCopyState("error");
      }
      return;
    }
    await copySummary();
  };

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <div className="surface-panel p-9 sm:p-14">
          <div className="eyebrow justify-center"><span className="status-dot" /> No result yet</div>
          <h1 className="mt-4 text-3xl font-semibold">Your next best starts here.</h1>
          <p className="mt-3 text-sm text-muted">Complete a typing test and your results will appear here.</p>
          <Link className="primary-button mt-7" href="/">Take a test</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Link href="/" className="back-link"><FiArrowLeft aria-hidden="true" /> Back to test</Link>
        <div className="mt-7 text-center">
          <div className="eyebrow justify-center"><span className="status-dot" /> Test complete · {result.mode} mode</div>
          <h1 className="page-title mt-4">That was <span className="accent-text">your rhythm.</span></h1>
          <p className="mt-3 text-sm text-muted">A clear snapshot of your focus and flow.</p>
        </div>

        <div className="result-hero surface-panel mt-9">
          <div className="result-score">
            <span className="text-sm font-medium text-muted">Words per minute</span>
            <strong>{result.wpm}</strong>
            <span className="text-sm text-muted">raw {result.rawWpm} WPM</span>
          </div>
          <div className="result-summary-grid">
            <ResultMetric label="Accuracy" value={`${result.accuracy}%`} />
            <ResultMetric label="CPM" value={result.cpm} />
            <ResultMetric label="Time" value={`${result.elapsedSeconds}s`} />
            <ResultMetric label="Correct" value={result.correctChars} />
            <ResultMetric label="Incorrect" value={result.incorrectChars} />
          </div>
        </div>

        <section className="surface-panel mt-5 p-5 sm:p-7" aria-labelledby="chart-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="chart-title" className="text-base font-semibold">Performance over time</h2>
              <p className="mt-1 text-sm text-muted">Your typing pace throughout this test.</p>
            </div>
            <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-400">WPM</span>
          </div>
          <div className="chart-wrap mt-5">
            <div className="chart-labels" aria-hidden="true"><span>{Math.max(20, ...result.samples.map((sample) => sample.wpm))}</span><span>0</span></div>
            <svg className="performance-chart" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Line chart showing typing speed during the test">
              <line x1="0" y1="15" x2="100" y2="15" className="chart-gridline" />
              <line x1="0" y1="52" x2="100" y2="52" className="chart-gridline" />
              <line x1="0" y1="90" x2="100" y2="90" className="chart-gridline" />
              {result.samples.length > 1 && <polyline points={chartPoints} className="chart-line" />}
              {result.samples.length === 1 && <circle cx="50" cy={chartPoints.split(",")[1]} r="2" className="chart-point" />}
            </svg>
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted"><span>Start</span><span>{result.elapsedSeconds}s</span></div>
        </section>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/" className="primary-button"><FiArrowLeft aria-hidden="true" /> Try again</Link>
          <button type="button" className="secondary-button" onClick={shareSummary}><FiShare2 aria-hidden="true" /> Share result</button>
          <button type="button" className="secondary-button" onClick={copySummary}>
            {copyState === "copied" ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
            {copyState === "copied" ? "Copied" : "Copy result"}
          </button>
        </div>
        {copyState === "error" && <p className="mt-3 text-center text-sm text-rose-400" role="alert">Could not share or copy your result. Check your browser permissions and try again.</p>}

        {history.length > 1 && (
          <section className="surface-panel mt-9 overflow-hidden" aria-labelledby="history-title">
            <div className="border-b border-line px-5 py-4 sm:px-7">
              <h2 id="history-title" className="font-semibold">Recent tests</h2>
              <p className="mt-1 text-sm text-muted">Saved on this device only.</p>
            </div>
            <div className="divide-y divide-[var(--line)]">
              {history.slice(1, 6).map((item) => (
                <div className="grid grid-cols-3 gap-3 px-5 py-3 text-sm sm:grid-cols-4 sm:px-7" key={item.id}>
                  <span className="text-muted">{new Date(item.date).toLocaleDateString()}</span>
                  <span className="font-mono font-semibold text-cyan-400">{item.wpm} WPM</span>
                  <span>{item.accuracy}% accuracy</span>
                  <span className="hidden capitalize text-muted sm:block">{item.mode}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </motion.div>
    </div>
  );
}

function ResultMetric({ label, value }: { label: string; value: string | number }) {
  return <div className="result-metric"><span>{label}</span><strong>{value}</strong></div>;
}
