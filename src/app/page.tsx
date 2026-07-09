"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Terminal, Code2, Cpu, FileJson, ArrowRight, Check, HelpCircle, GraduationCap } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

// Floating code snippet cards component for hero background
function FloatingSnippet({ code, delay, x, y }: { code: string; delay: number; x: string; y: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: [0.1, 0.4, 0.1], y: ["0px", "-15px", "0px"] }}
      transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}
      style={{ left: x, top: y }}
      className="absolute p-3 rounded-lg border border-zinc-200/10 dark:border-zinc-800/20 bg-white/5 dark:bg-zinc-950/20 backdrop-blur-md font-mono text-[9px] text-violet-500/80 shadow-lg select-none hidden md:block"
    >
      <pre>{code}</pre>
    </motion.div>
  );
}

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const features = [
    {
      icon: <Cpu className="w-5 h-5 text-violet-500" />,
      title: "24-Section Deep Analysis",
      description: "From line-by-line compiler analysis to graph visualizers and dry run tables, we explain everything.",
    },
    {
      icon: <Terminal className="w-5 h-5 text-emerald-500" />,
      title: "Interactive Dry Runs",
      description: "Step through stack arrays, pointer allocations, and variables sequentially like an interpreter.",
    },
    {
      icon: <Code2 className="w-5 h-5 text-amber-500" />,
      title: "Code Optimization",
      description: "Generates optimized, production-ready code with detailed comparison charts of execution times.",
    },
    {
      icon: <GraduationCap className="w-5 h-5 text-sky-500" />,
      title: "AI Interview Coach",
      description: "Simulates actual technical questions, follow-ups, and common pitfalls you will encounter at FAANG.",
    },
  ];

  const faqs = [
    {
      q: "What languages does AetherDSA support?",
      a: "We support major enterprise and system languages including Java, C++, Python, JavaScript, TypeScript, Go, Rust, C, Swift, and Kotlin.",
    },
    {
      q: "Is AetherDSA actually free?",
      a: "Yes! By using the Gemini 2.5 Flash API via client credentials, you can run detailed code compilations and analyses completely free.",
    },
    {
      q: "How does the complexity visualizer work?",
      a: "It parses your execution loops and creates standard mathematical time curves, plotting the relative operation count of your code dynamically.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      {/* Top Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent -z-10 blur-3xl pointer-events-none"></div>

      {/* NAVBAR */}
      <nav className="glass sticky top-0 z-50 border-b border-zinc-200/20 dark:border-zinc-800/30 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-mono font-bold text-lg tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400">
              AETHER<span className="text-violet-500">DSA</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-sm font-semibold hover:text-violet-500 transition font-mono"
            >
              Dashboard
            </Link>
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-mono text-xs font-bold rounded-xl transition flex items-center gap-1 hover:opacity-90 shadow-sm"
            >
              Launch Editor <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Floating background code pieces */}
        <FloatingSnippet code="vector<int> dp(n, -1);\nint ans = solve(n-1, dp);" delay={0} x="8%" y="22%" />
        <FloatingSnippet code="while (low <= high) {\n  int mid = low + (high - low) / 2;\n}" delay={1.5} x="82%" y="18%" />
        <FloatingSnippet code="struct Node {\n  int val;\n  Node* next;\n};" delay={3} x="12%" y="65%" />
        <FloatingSnippet code="fn dfs(u: usize, visited: &mut Vec<bool>) {\n  visited[u] = true;\n}" delay={4.5} x="80%" y="60%" />

        {/* AI Tag */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 font-mono text-xs font-semibold mb-6 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Tutor Engine
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight max-w-4xl leading-[1.1] mb-6"
        >
          Master Data Structures & Algorithms with{" "}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-400">
            Interactive AI
          </span>
        </motion.h1>

        {/* Subhead */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-zinc-500 dark:text-zinc-400 text-base sm:text-lg max-w-2xl leading-relaxed mb-10"
        >
          Paste any complex code snippet. Get full compiler line explanation, step-by-step memory simulation, bug diff audits, and interactive study decks.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center items-center gap-4"
        >
          <Link
            href="/dashboard"
            className="px-8 py-3 bg-violet-600 text-white hover:bg-violet-700 text-sm font-semibold rounded-xl transition flex items-center gap-2 shadow-lg shadow-violet-600/20 font-mono"
          >
            Start Analyzing Free <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="px-8 py-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-sm font-semibold rounded-xl transition font-mono text-zinc-700 dark:text-zinc-300"
          >
            Learn More
          </a>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-zinc-200/50 dark:border-zinc-900/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold font-mono">
            Full-Spectrum Learning System
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Everything you need to master code analysis and DSA logic, powered by Google's Gemini Flash model.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm flex flex-col justify-between hover:border-violet-500 transition duration-300 group"
            >
              <div className="space-y-4">
                <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl w-fit group-hover:scale-110 transition">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-bold font-mono text-zinc-800 dark:text-zinc-200">
                  {feature.title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-zinc-200/50 dark:border-zinc-900/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold font-mono">
            How It Works
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            From raw logic submission to complete mental models in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-3 relative overflow-hidden">
            <span className="text-7xl font-bold font-mono text-zinc-100 dark:text-zinc-900 absolute -right-3 -top-3 select-none">
              01
            </span>
            <h3 className="text-sm font-bold font-mono">Paste Code</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Submit your dynamic program, search matrix, recursive nodes or list logic in the language of your choice.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-3 relative overflow-hidden">
            <span className="text-7xl font-bold font-mono text-zinc-100 dark:text-zinc-900 absolute -right-3 -top-3 select-none">
              02
            </span>
            <h3 className="text-sm font-bold font-mono">Trigger Model</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Gemini model executes compiler line logic, tracks pointer states, isolates errors, and generates interactive study tools.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-3 relative overflow-hidden">
            <span className="text-7xl font-bold font-mono text-zinc-100 dark:text-zinc-900 absolute -right-3 -top-3 select-none">
              03
            </span>
            <h3 className="text-sm font-bold font-mono">Study & Adapt</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Run step-by-step dry run simulations, flip cards, solve quizzes, and copy templates to reinforce your coding logic.
            </p>
          </div>
        </div>
      </section>

      {/* FAQS SECTION */}
      <section className="py-20 px-6 max-w-3xl mx-auto border-t border-zinc-200/50 dark:border-zinc-900/50">
        <h2 className="text-2xl font-bold font-mono text-center mb-12">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-950 shadow-sm"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-5 text-left font-semibold text-sm flex items-center justify-between gap-4 font-mono text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition"
              >
                <span>{faq.q}</span>
                <HelpCircle className={`w-4.5 h-4.5 text-violet-500 transition-transform ${activeFaq === idx ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {activeFaq === idx && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 pt-0 text-xs leading-relaxed text-zinc-500 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/20">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-zinc-200/50 dark:border-zinc-900/50 px-6 bg-zinc-50 dark:bg-zinc-950/20 text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-mono font-bold text-xs tracking-wider text-zinc-800 dark:text-zinc-300">
              AETHER<span className="text-violet-500">DSA</span>
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs font-mono">
            <span>&copy; {new Date().getFullYear()} AetherDSA. All rights reserved.</span>
            <Link href="/dashboard" className="hover:text-violet-500 transition">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
