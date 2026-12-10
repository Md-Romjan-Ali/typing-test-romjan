"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiBookOpen, FiCode, FiLayers, FiTarget, FiZap } from "react-icons/fi";
import TypingTest from "@/components/TypingTest";
import { PRACTICE_TEXTS, type PracticeCategory } from "@/lib/typing";

const categories: {
  name: PracticeCategory;
  description: string;
  icon: typeof FiBookOpen;
  level: string;
}[] = [
  { name: "Beginner", description: "Build confidence with short, familiar sentences.", icon: FiBookOpen, level: "Start here" },
  { name: "Intermediate", description: "Settle into a steady rhythm with longer lines.", icon: FiLayers, level: "Getting there" },
  { name: "Advanced", description: "Practice precision with more complex vocabulary.", icon: FiZap, level: "Challenge" },
  { name: "Programming", description: "Type real-looking syntax, brackets, and symbols.", icon: FiCode, level: "Developer" },
  { name: "Common English Words", description: "Work through frequently used everyday words.", icon: FiTarget, level: "Vocabulary" },
  { name: "Paragraph Practice", description: "Strengthen focus across a complete passage.", icon: FiBookOpen, level: "Long form" },
];

export default function PracticePage() {
  const [selected, setSelected] = useState<PracticeCategory | null>(null);

  if (selected) {
    return (
      <div>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-8 sm:px-8">
          <div>
            <p className="eyebrow"><span className="status-dot" /> Practice · {selected}</p>
            <h1 className="mt-2 text-xl font-semibold">Take it at your own pace.</h1>
          </div>
          <button type="button" className="text-button" onClick={() => setSelected(null)}>Choose another</button>
        </div>
        <TypingTest key={selected} practiceCategory={selected} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow"><span className="status-dot" /> A little practice goes a long way</div>
        <h1 className="page-title mt-4">Practice with <span className="accent-text">purpose.</span></h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
          Choose a level or topic, then focus on consistency. There is no clock pressure in practice mode.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(({ name, description, icon: Icon, level }) => (
            <button
              type="button"
              onClick={() => setSelected(name)}
              className="practice-card text-left"
              key={name}
            >
              <span className="practice-icon"><Icon aria-hidden="true" /></span>
              <span className="mt-5 block text-xs font-medium uppercase tracking-[0.14em] text-cyan-400">{level}</span>
              <span className="mt-2 block text-lg font-semibold">{name}</span>
              <span className="mt-2 block text-sm leading-6 text-muted">{description}</span>
              <span className="mt-5 block text-sm font-medium text-cyan-400">Start practicing <span aria-hidden="true">→</span></span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs text-muted">{Object.keys(PRACTICE_TEXTS).length} focused practice sets · Your results are saved locally</p>
      </motion.div>
    </div>
  );
}
