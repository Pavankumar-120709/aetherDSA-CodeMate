"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Lightbulb, Lock, Unlock, HelpCircle, Eye } from "lucide-react";

interface HintModeProps {
  hints: string[];
  almostThere: string;
  finalSolution: string;
}

export default function HintMode({ hints, almostThere, finalSolution }: HintModeProps) {
  const [activeStage, setActiveStage] = useState(0); // 0: initial, 1..N: hints, N+1: almost there, N+2: final solution

  const totalStages = hints.length + 2; // Hints + Almost There + Final Solution

  const handleNextStage = () => {
    setActiveStage((prev) => Math.min(totalStages, prev + 1));
  };

  const handleReset = () => {
    setActiveStage(0);
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto p-2">
      {/* Tracker Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-violet-500" />
          <span className="text-xs font-mono font-bold text-zinc-500 uppercase">
            Progressive Hints Mode
          </span>
        </div>
        <span className="text-xs bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1 rounded-full font-semibold font-mono text-zinc-600 dark:text-zinc-400">
          Stage {activeStage} of {totalStages}
        </span>
      </div>

      {/* Hints Pipeline */}
      <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-6 space-y-6">
        {/* Step dots */}
        {Array.from({ length: totalStages + 1 }).map((_, idx) => {
          const isActive = activeStage >= idx;
          return (
            <div
              key={idx}
              className={`absolute left-0 w-2.5 h-2.5 rounded-full -translate-x-[5.5px] top-[14px] transition-colors duration-300 ${
                isActive ? "bg-violet-500 ring-4 ring-violet-500/20" : "bg-zinc-300 dark:bg-zinc-700"
              }`}
            />
          );
        })}

        {/* Dynamic Clues rendering */}
        {/* Stage 0 Intro Card */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
            <h4 className="text-xs font-mono font-bold text-violet-500 uppercase flex items-center gap-2">
              <Lightbulb className="w-4 h-4" /> Tutor Prompt
            </h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 leading-relaxed">
              Don't spoil the solution! Let's approach the logic step-by-step. Click below to reveal hints and structure the algorithm.
            </p>
          </div>
        </div>

        {/* Progressive Hints List */}
        {hints.map((hint, idx) => {
          const showHint = activeStage > idx;

          return (
            <AnimatePresence key={idx}>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 shadow-sm"
                >
                  <h4 className="text-xs font-mono font-bold text-violet-500 uppercase flex items-center gap-2">
                    <Unlock className="w-3.5 h-3.5" /> Hint {idx + 1}
                  </h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 leading-relaxed">
                    {hint}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          );
        })}

        {/* Almost there step */}
        {activeStage > hints.length && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 shadow-sm"
          >
            <h4 className="text-xs font-mono font-bold text-amber-500 uppercase flex items-center gap-2">
              <HelpCircle className="w-4 h-4" /> Almost There!
            </h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 leading-relaxed">
              {almostThere}
            </p>
          </motion.div>
        )}

        {/* Final Solution code */}
        {activeStage > hints.length + 1 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm space-y-3"
          >
            <h4 className="text-xs font-mono font-bold text-emerald-500 uppercase flex items-center gap-2">
              <Eye className="w-4 h-4" /> Final Algorithm Walkthrough
            </h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {finalSolution}
            </p>
          </motion.div>
        )}
      </div>

      {/* Buttons bar */}
      <div className="pt-4 flex gap-3">
        {activeStage < totalStages ? (
          <button
            onClick={handleNextStage}
            className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold transition text-sm flex items-center justify-center gap-2 shadow-md"
          >
            <Lightbulb className="w-4 h-4" /> Reveal Clue {activeStage + 1}
          </button>
        ) : (
          <button
            onClick={handleReset}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-semibold transition text-sm flex items-center justify-center gap-2 shadow-md dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
          >
            Reset Coaching Stages
          </button>
        )}
      </div>
    </div>
  );
}
