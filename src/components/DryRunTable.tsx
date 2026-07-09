"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";

interface DryRunStep {
  iteration: string;
  variables: Record<string, string>;
  pointers: Record<string, string>;
  dataStructures: {
    stack?: string[];
    queue?: string[];
    array?: string[];
    hashmap?: Record<string, string>;
    other?: string;
  };
  explanation: string;
}

interface DryRunTableProps {
  steps: DryRunStep[];
}

export default function DryRunTable({ steps }: DryRunTableProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playInterval, setPlayInterval] = useState<NodeJS.Timeout | null>(null);

  if (!steps || steps.length === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 font-mono">
        No dry run sequence generated for this analysis.
      </div>
    );
  }

  const step = steps[currentStep];

  const handleNext = () => {
    setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
  };

  const handlePrev = () => {
    setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const handleReset = () => {
    setCurrentStep(0);
    if (isPlaying) togglePlay();
  };

  const togglePlay = () => {
    if (isPlaying) {
      if (playInterval) {
        clearInterval(playInterval);
        setPlayInterval(null);
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      const interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            clearInterval(interval);
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
      setPlayInterval(interval);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition"
            title="Restart simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition disabled:opacity-50 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={togglePlay}
            className="px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700 transition flex items-center gap-2 text-sm"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Auto Play
              </>
            )}
          </button>
          <button
            onClick={handleNext}
            disabled={currentStep === steps.length - 1}
            className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition disabled:opacity-50 disabled:pointer-events-none"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="text-sm font-mono font-medium text-zinc-600 dark:text-zinc-300">
          Step <span className="text-violet-500">{currentStep + 1}</span> of {steps.length} — {step.iteration}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-violet-600"
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.2 }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column: Variables & Pointers */}
        <div className="space-y-4">
          {/* Variables Card */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
            <h3 className="text-xs font-mono tracking-wider font-semibold text-zinc-500 uppercase mb-3">
              Variables
            </h3>
            {Object.keys(step.variables).length === 0 ? (
              <p className="text-sm text-zinc-500 font-mono">None initialized</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(step.variables).map(([name, value]) => (
                  <div
                    key={name}
                    className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-900 last:border-0"
                  >
                    <span className="font-mono text-sm text-violet-500 dark:text-violet-400 font-semibold">
                      {name}
                    </span>
                    <motion.span
                      key={value}
                      initial={{ scale: 0.9, color: "#8b5cf6" }}
                      animate={{ scale: 1, color: "var(--foreground)" }}
                      className="font-mono text-sm font-medium"
                    >
                      {value}
                    </motion.span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pointers Card */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
            <h3 className="text-xs font-mono tracking-wider font-semibold text-zinc-500 uppercase mb-3">
              Pointers & Indices
            </h3>
            {Object.keys(step.pointers).length === 0 ? (
              <p className="text-sm text-zinc-500 font-mono">No active pointers</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(step.pointers).map(([name, val]) => (
                  <div
                    key={name}
                    className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-900 last:border-0"
                  >
                    <span className="font-mono text-sm text-emerald-500 dark:text-emerald-400 font-semibold">
                      {name}
                    </span>
                    <motion.span
                      key={val}
                      initial={{ scale: 0.9, color: "#10b981" }}
                      animate={{ scale: 1, color: "var(--foreground)" }}
                      className="font-mono text-sm font-medium"
                    >
                      {val}
                    </motion.span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center column: Interactive Memory Stack/Queue visualizer */}
        <div className="md:col-span-2 space-y-4">
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm min-h-[220px] flex flex-col">
            <h3 className="text-xs font-mono tracking-wider font-semibold text-zinc-500 uppercase mb-4">
              Data Structure Memory State
            </h3>

            <div className="flex-1 flex flex-col justify-center items-center gap-6">
              {/* Array state visualization */}
              {step.dataStructures.array && step.dataStructures.array.length > 0 && (
                <div className="w-full">
                  <div className="text-xs text-zinc-400 font-mono mb-2">ARRAY VISUALIZER:</div>
                  <div className="flex items-center flex-wrap gap-1.5">
                    {step.dataStructures.array.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center"
                      >
                        <motion.div
                          layout
                          className={`w-10 h-10 border rounded-lg flex items-center justify-center font-mono text-sm font-bold shadow-sm ${
                            Object.values(step.pointers).includes(idx.toString())
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                          }`}
                        >
                          {item}
                        </motion.div>
                        <span className="text-[10px] text-zinc-500 font-mono mt-1">[{idx}]</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stack state visualization */}
              {step.dataStructures.stack && step.dataStructures.stack.length > 0 && (
                <div className="flex flex-col items-center">
                  <div className="text-xs text-zinc-400 font-mono mb-2">STACK (TOP AT TOP):</div>
                  <div className="flex flex-col border-b-4 border-x-2 border-zinc-300 dark:border-zinc-700 w-24 p-1 gap-1">
                    <AnimatePresence mode="popLayout">
                      {step.dataStructures.stack.map((item, idx) => (
                        <motion.div
                          key={`${item}-${idx}`}
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="h-8 bg-violet-500/15 border border-violet-500/30 rounded flex items-center justify-center font-mono text-xs font-bold text-violet-400 shadow-sm"
                        >
                          {item}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* Queue state visualization */}
              {step.dataStructures.queue && step.dataStructures.queue.length > 0 && (
                <div className="w-full flex flex-col items-center">
                  <div className="text-xs text-zinc-400 font-mono mb-2">QUEUE (LEFT = FRONT, RIGHT = REAR):</div>
                  <div className="flex items-center border-y-2 border-zinc-300 dark:border-zinc-700 p-1.5 gap-1.5 min-w-[200px] justify-center">
                    <AnimatePresence mode="popLayout">
                      {step.dataStructures.queue.map((item, idx) => (
                        <motion.div
                          key={`${item}-${idx}`}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="w-10 h-8 bg-amber-500/15 border border-amber-500/30 rounded flex items-center justify-center font-mono text-xs font-bold text-amber-500 shadow-sm"
                        >
                          {item}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* Hashmap visualization */}
              {step.dataStructures.hashmap && Object.keys(step.dataStructures.hashmap).length > 0 && (
                <div className="w-full">
                  <div className="text-xs text-zinc-400 font-mono mb-2">HASH MAP BUCKETS:</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(step.dataStructures.hashmap).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-center gap-2 p-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
                      >
                        <span className="font-mono text-xs font-bold text-teal-400">{k}</span>
                        <span className="text-zinc-400 font-mono text-xs">→</span>
                        <span className="font-mono text-xs font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Other string based visualization fallback */}
              {step.dataStructures.other && (
                <div className="w-full">
                  <div className="text-xs text-zinc-400 font-mono mb-2">DS REPRESENTATION:</div>
                  <pre className="font-mono text-xs bg-zinc-50 dark:bg-zinc-900 p-3 rounded-lg overflow-x-auto text-zinc-300 border border-zinc-200 dark:border-zinc-800 leading-relaxed whitespace-pre-wrap">
                    {step.dataStructures.other}
                  </pre>
                </div>
              )}

              {/* Empty state fallbacks */}
              {!step.dataStructures.array &&
                !step.dataStructures.stack &&
                !step.dataStructures.queue &&
                !step.dataStructures.hashmap &&
                !step.dataStructures.other && (
                  <p className="text-sm text-zinc-500 font-mono">Memory configurations remain flat for this step.</p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Description Explainer */}
      <div className="p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/10 border border-violet-100 dark:border-violet-900/50">
        <h4 className="text-xs font-mono font-bold text-violet-500 uppercase mb-2">
          Step Explanation
        </h4>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {step.explanation}
        </p>
      </div>
    </div>
  );
}
