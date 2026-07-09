"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, RefreshCw, Award, AlertCircle } from "lucide-react";

interface Flashcard {
  question: string;
  answer: string;
  memoryTrick: string;
}

interface FlashcardsProps {
  cards: Flashcard[];
}

export default function Flashcards({ cards }: FlashcardsProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [learntCards, setLearntCards] = useState<Record<number, boolean>>({});

  if (!cards || cards.length === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 font-mono">
        No flashcards generated for this analysis.
      </div>
    );
  }

  const card = cards[currentIdx];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev > 0 ? prev - 1 : cards.length - 1));
    }, 150);
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const markLearnt = (idx: number, learnt: boolean) => {
    setLearntCards((prev) => ({ ...prev, [idx]: learnt }));
  };

  const scoreLearnt = Object.values(learntCards).filter(Boolean).length;

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Learning Status Banner */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <span className="text-xs font-mono font-bold text-zinc-500 uppercase">
          Learning deck: {currentIdx + 1} of {cards.length}
        </span>
        <span className="text-xs font-mono font-bold text-violet-500 flex items-center gap-1">
          <Award className="w-3.5 h-3.5" /> Checked: {scoreLearnt}/{cards.length}
        </span>
      </div>

      {/* 3D Flashcard Container */}
      <div
        className="w-full h-64 cursor-pointer select-none perspective-1000"
        onClick={toggleFlip}
      >
        <motion.div
          className="relative w-full h-full duration-500 transform-style-3d shadow-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          {/* FRONT SIDE */}
          <div className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between backface-hidden rounded-2xl">
            <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded text-zinc-500 w-fit">
              QUESTION
            </span>
            
            <p className="text-base font-semibold leading-relaxed text-center text-zinc-800 dark:text-zinc-100 px-2 flex-1 flex items-center justify-center">
              {card.question}
            </p>

            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-400 font-mono">
              <RefreshCw className="w-3 h-3 animate-spin" /> Click to flip & reveal
            </div>
          </div>

          {/* BACK SIDE */}
          <div
            className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between backface-hidden rounded-2xl bg-zinc-50 dark:bg-zinc-900/60"
            style={{ transform: "rotateY(180deg)" }}
          >
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/10 px-2 py-0.5 rounded w-fit">
              ANSWER KEY
            </span>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed text-center font-medium px-2 flex-1 flex items-center justify-center">
              {card.answer}
            </p>

            {/* Memory Trick box */}
            {card.memoryTrick && (
              <div className="p-2.5 bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/15 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                <div className="text-[11px] leading-relaxed text-left text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-violet-500">Trick:</span> {card.memoryTrick}
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-400 font-mono mt-2">
              <RefreshCw className="w-3 h-3" /> Click to return
            </div>
          </div>
        </motion.div>
      </div>

      {/* Confidence check & Swipers */}
      <div className="flex justify-between items-center gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className="p-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-xl transition border border-zinc-200 dark:border-zinc-800"
        >
          <ChevronLeft className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        </button>

        <div className="flex gap-2 flex-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              markLearnt(currentIdx, false);
              handleNext();
            }}
            className="flex-1 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-xl font-mono hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
          >
            Study Again
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              markLearnt(currentIdx, true);
              handleNext();
            }}
            className="flex-1 py-2 text-xs bg-emerald-600 text-white rounded-xl font-mono font-medium hover:bg-emerald-700 transition"
          >
            Got It!
          </button>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="p-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-xl transition border border-zinc-200 dark:border-zinc-800"
        >
          <ChevronRight className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        </button>
      </div>
    </div>
  );
}
