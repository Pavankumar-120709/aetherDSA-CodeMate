"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, RotateCcw, HelpCircle, Trophy } from "lucide-react";

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizSectionProps {
  questions: QuizQuestion[];
}

export default function QuizSection({ questions }: QuizSectionProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  }, [questions]);

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 font-mono">
        No quiz questions generated for this code snippet.
      </div>
    );
  }

  const question = questions[currentIdx] || questions[0];

  const handleOptionSelect = (idx: number) => {
    if (submitted) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    if (selectedOption === null || submitted) return;
    
    const isCorrect = selectedOption === question.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setSubmitted(true);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setSubmitted(false);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      // Trigger canvas-confetti
      import("canvas-confetti").then((m) => {
        const confetti = m.default;
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      });
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-xl mx-auto p-2">
      <AnimatePresence mode="wait">
        {!quizFinished ? (
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header info */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-violet-500" />
                <span className="text-xs font-mono font-bold text-zinc-500 uppercase">
                  Question {currentIdx + 1} of {questions.length}
                </span>
              </div>
              <span className="text-xs bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1 rounded-full font-semibold font-mono text-zinc-600 dark:text-zinc-400">
                Score: {score}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-base font-semibold leading-relaxed text-zinc-800 dark:text-zinc-100">
              {question.question}
            </h3>

            {/* Options list */}
            <div className="space-y-3">
              {question.options.map((option, idx) => {
                let buttonStyle = "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900";
                
                if (selectedOption === idx) {
                  buttonStyle = "border-violet-500 bg-violet-500/5 ring-1 ring-violet-500";
                }

                if (submitted) {
                  if (idx === question.correctIndex) {
                    buttonStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium";
                  } else if (selectedOption === idx) {
                    buttonStyle = "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400";
                  } else {
                    buttonStyle = "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={submitted}
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition flex items-center justify-between gap-3 ${buttonStyle}`}
                  >
                    <span>{option}</span>
                    {submitted && idx === question.correctIndex && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                    {submitted && selectedOption === idx && idx !== question.correctIndex && (
                      <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Action panel */}
            <div className="pt-4 flex justify-between items-center gap-4">
              {!submitted ? (
                <button
                  disabled={selectedOption === null}
                  onClick={handleSubmit}
                  className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:pointer-events-none text-white rounded-xl font-semibold transition text-sm shadow-sm"
                >
                  Verify Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-semibold transition text-sm shadow-sm dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900"
                >
                  {currentIdx === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                </button>
              )}
            </div>

            {/* Explanation popout */}
            {submitted && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-1.5"
              >
                <div className="text-xs font-mono font-bold text-zinc-500 uppercase">
                  Explanation
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {question.explanation}
                </p>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-12 space-y-6"
          >
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto animate-bounce" />
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-mono">QUIZ COMPLETED!</h2>
              <p className="text-zinc-500 text-sm">
                You scored <span className="text-violet-500 font-bold">{score}</span> out of{" "}
                <span className="font-semibold">{questions.length}</span> questions.
              </p>
            </div>

            <button
              onClick={handleRestart}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold transition text-sm shadow-sm flex items-center gap-2 mx-auto"
            >
              <RotateCcw className="w-4 h-4" /> Restart Quiz
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
