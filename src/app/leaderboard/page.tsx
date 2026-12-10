"use client";

import { useMemo, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { FiAward, FiInfo } from "react-icons/fi";
import {
  getHistorySnapshot,
  parseHistorySnapshot,
  subscribeToStorage,
} from "@/lib/persistence";

const demoPlayers = [
  { name: "wordsmith", wpm: 142, accuracy: 99, region: "US" },
  { name: "keyframe", wpm: 128, accuracy: 98, region: "GB" },
  { name: "softsignal", wpm: 117, accuracy: 99, region: "CA" },
  { name: "bluehour", wpm: 109, accuracy: 97, region: "AU" },
  { name: "littlebylittle", wpm: 96, accuracy: 98, region: "DE" },
];

export default function LeaderboardPage() {
  const historyJson = useSyncExternalStore(subscribeToStorage, getHistorySnapshot, () => "[]");
  const history = useMemo(() => parseHistorySnapshot(historyJson), [historyJson]);
  const personalBest = history.reduce(
    (best, result) => (result.wpm > best.wpm ? result : best),
    { wpm: 0, accuracy: 0 },
  );
  const rows = [
    ...demoPlayers,
    ...(personalBest.wpm > 0
      ? [{ name: "you", wpm: personalBest.wpm, accuracy: personalBest.accuracy, region: "LOCAL" }]
      : []),
  ].sort((a, b) => b.wpm - a.wpm);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow"><span className="status-dot" /> This week</div>
        <h1 className="page-title mt-4">The <span className="accent-text">leaderboard.</span></h1>
        <p className="mt-3 text-sm text-muted sm:text-base">A little friendly inspiration from the fastest fingers around.</p>
        <div className="surface-panel mt-9 overflow-hidden">
          <div className="flex items-start gap-3 border-b border-line px-5 py-4 sm:px-7">
            <FiInfo className="mt-0.5 shrink-0 text-cyan-400" aria-hidden="true" />
            <p className="text-sm leading-6 text-muted">Community standings are demo data for now. Your personal best is read from this browser and never leaves your device.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="leaderboard-table">
              <thead><tr><th scope="col">Rank</th><th scope="col">Typist</th><th scope="col">WPM</th><th scope="col">Accuracy</th><th scope="col">Region</th></tr></thead>
              <tbody>
                {rows.map((player, index) => (
                  <tr className={player.name === "you" ? "leaderboard-you" : ""} key={`${player.name}-${index}`}>
                    <td><span className={`rank-badge ${index < 3 ? "rank-top" : ""}`}>{index === 0 && <FiAward aria-hidden="true" />}{index + 1}</span></td>
                    <td className="font-medium">{player.name === "you" ? "you · personal best" : player.name}</td>
                    <td className="font-mono font-semibold text-cyan-400">{player.wpm}</td>
                    <td>{player.accuracy}%</td>
                    <td className="text-muted">{player.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
