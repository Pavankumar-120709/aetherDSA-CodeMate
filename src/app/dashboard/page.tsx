"use client";

import React, { useState, useEffect } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import MonacoEditorWrapper from "@/components/MonacoEditorWrapper";
import DryRunTable from "@/components/DryRunTable";
import DebuggerPanel from "@/components/DebuggerPanel";
import VisualExplanation from "@/components/VisualExplanation";
import ComplexityVisualizer from "@/components/ComplexityVisualizer";
import QuizSection from "@/components/QuizSection";
import HintMode from "@/components/HintMode";
import CodeExport from "@/components/CodeExport";
import ThemeToggle from "@/components/ThemeToggle";
import { AnalysisResponse } from "@/types/analysis";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import {
  Sparkles,
  Terminal,
  Code2,
  Trash2,
  Play,
  Search,
  BookOpen,
  CheckCircle,
  HelpCircle,
  FolderOpen,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  Award,
  AlertTriangle,
  Lightbulb,
  FileCode,
  Languages,
  BookMarked,
  Info,
  Layers,
  Wrench,
  Layers3,
  LightbulbOff,
  Copy,
  Check
} from "lucide-react";
import Link from "next/link";

const LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
  { value: "c", label: "C" },
];

const SAMPLE_CODES: Record<string, Record<string, string>> = {
  python: {
    "Two Sum (HashMap)": `def two_sum(nums, target):\n    prev_map = {}\n    for i, n in enumerate(nums):\n        diff = target - n\n        if diff in prev_map:\n            return [prev_map[diff], i]\n        prev_map[n] = i\n    return []`,
    "Binary Search": `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1`,
  },
  cpp: {
    "Valid Parentheses (Stack)": `#include <stack>\n#include <string>\n#include <unordered_map>\nusing namespace std;\n\nbool isValid(string s) {\n    stack<char> st;\n    unordered_map<char, char> closeToOpen = {\n        {')', '('}, {']', '['}, {'}', '{'}\n    };\n    \n    for (char c : s) {\n        if (closeToOpen.count(c)) {\n            if (!st.empty() && st.top() == closeToOpen[c]) {\n                st.pop();\n            } else {\n                return false;\n            }\n        } else {\n            st.push(c);\n        }\n    }\n    return st.empty();\n}`,
  },
  java: {
    "DFS on Graph": `import java.util.*;\n\nclass Solution {\n    public void dfs(int node, List<List<Integer>> adj, boolean[] visited) {\n        visited[node] = true;\n        for (int neighbor : adj.get(node)) {\n            if (!visited[neighbor]) {\n                dfs(neighbor, adj, visited);\n            }\n        }\n    }\n}`,
  },
};

export default function Dashboard() {
  // Editor State
  const [code, setCode] = useState(SAMPLE_CODES.python["Two Sum (HashMap)"]);
  const [language, setLanguage] = useState("python");
  const [wordWrap, setWordWrap] = useState(true);
  const [fontSize, setFontSize] = useState(14);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<string | null>(null);

  // Analysis State
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [streamText, setStreamText] = useState("");

  // Navigation / Search within analysis
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Restore state from localStorage on initial client mount
  useEffect(() => {
    const savedCode = localStorage.getItem("dsa-tutor-code");
    if (savedCode !== null) setCode(savedCode);

    const savedLang = localStorage.getItem("dsa-tutor-lang");
    if (savedLang) setLanguage(savedLang);

    const savedAnalysis = localStorage.getItem("dsa-tutor-analysis");
    if (savedAnalysis) {
      try {
        setAnalysisData(JSON.parse(savedAnalysis));
      } catch (e) {
        console.error("Failed to parse saved analysis data", e);
      }
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("dsa-tutor-code", code);
  }, [code]);

  useEffect(() => {
    localStorage.setItem("dsa-tutor-lang", language);
  }, [language]);

  useEffect(() => {
    if (analysisData) {
      localStorage.setItem("dsa-tutor-analysis", JSON.stringify(analysisData));
    } else {
      localStorage.removeItem("dsa-tutor-analysis");
    }
  }, [analysisData]);

  // Scroll stream console to bottom
  useEffect(() => {
    if (isLoading) {
      const el = document.getElementById("stream-terminal");
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [streamText, isLoading]);

  // Load language default code on swap
  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    const defaults = SAMPLE_CODES[lang];
    if (defaults) {
      const firstKey = Object.keys(defaults)[0];
      setCode(defaults[firstKey]);
    } else {
      setCode(`// Preloaded template for ${lang}\n`);
    }
  };

  const handleSampleSelect = (sampleName: string) => {
    if (SAMPLE_CODES[language]?.[sampleName]) {
      setCode(SAMPLE_CODES[language][sampleName]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCode(event.target.result as string);
      }
    };
    reader.readAsText(file);
  };

  const handlePasteCode = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setCode(text);
    } catch (err) {
      console.error("Paste blocked", err);
    }
  };

  const handleRunAnalysis = async () => {
    if (!code.trim()) return;
    setIsLoading(true);
    setApiError(null);
    setAnalysisData(null);
    setStreamText("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to initiate analysis request.");
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error("API streaming body could not be initialized.");
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setStreamText(accumulated);
      }

      let cleanJson = accumulated.trim();
      if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```json\s*/i, "").replace(/```$/, "");
      }
      cleanJson = cleanJson.trim();

      const parsedData = JSON.parse(cleanJson);
      setAnalysisData(parsedData);
      setActiveTab("overview");
    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during streaming compilation.");
    } finally {
      setIsLoading(false);
    }
  };

  // 24 Tab specifications
  const tabsList = [
    { id: "overview", label: "Overview", icon: <BookOpen className="w-4 h-4" /> },
    { id: "lineByLine", label: "Line By Line", icon: <FileCode className="w-4 h-4" /> },
    { id: "dryRun", label: "Dry Run", icon: <Terminal className="w-4 h-4" /> },
    { id: "debugger", label: "Debugger", icon: <Wrench className="w-4 h-4" /> },
    { id: "complexity", label: "Complexity", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "patterns", label: "DSA Patterns", icon: <Layers3 className="w-4 h-4" /> },
    { id: "templates", label: "Templates", icon: <Layers className="w-4 h-4" /> },
    { id: "similarProblems", label: "Similar Problems", icon: <BookMarked className="w-4 h-4" /> },
    { id: "interviewQuestions", label: "Interview Qs", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "optimization", label: "Optimization", icon: <Sparkles className="w-4 h-4" /> },
    { id: "otherLanguages", label: "Other Languages", icon: <Languages className="w-4 h-4" /> },
    { id: "visualExplanation", label: "Visual explanation", icon: <Info className="w-4 h-4" /> },
    { id: "pseudocode", label: "Pseudocode", icon: <Code2 className="w-4 h-4" /> },
    { id: "commonMistakes", label: "Common Mistakes", icon: <AlertTriangle className="w-4 h-4" /> },
    { id: "cheatSheet", label: "Cheat Sheet", icon: <CheckCircle className="w-4 h-4" /> },
    { id: "learningPath", label: "Learning Path", icon: <Lightbulb className="w-4 h-4" /> },
    { id: "edgeCases", label: "Edge Cases", icon: <AlertTriangle className="w-4 h-4" /> },
    { id: "testCaseGenerator", label: "Test Cases", icon: <Wrench className="w-4 h-4" /> },
    { id: "quizMode", label: "Quiz Mode", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "aiHintMode", label: "Hint Mode", icon: <LightbulbOff className="w-4 h-4" /> },
    { id: "complexityVisualizer", label: "Complexity Chart", icon: <TrendingUp className="w-4 h-4" /> },
  ];

  const filteredTabs = tabsList.filter((t) =>
    t.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyLangCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeIdx(id);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* HEADER BAR */}
      <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-6 shrink-0 bg-white dark:bg-zinc-950/40 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-1 text-xs text-zinc-500 hover:text-violet-500 font-mono">
            <ArrowLeft className="w-3.5 h-3.5" /> Back Home
          </Link>
          <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800"></div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-mono font-bold text-sm tracking-wider">AETHER<span className="text-violet-500 font-semibold">TUTOR</span></span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      {/* WORKSPACE RESIZABLE GRID */}
      <div className="flex-1 min-h-0 relative">
        <PanelGroup direction="horizontal">
          {/* LEFT PANEL: Monaco Editor */}
          <Panel defaultSize={45} minSize={30} className="p-4 flex flex-col h-full space-y-4">
            {/* Editor Toolbars */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 dark:bg-zinc-900/60 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800/80">
              <div className="flex items-center gap-3">
                {/* Language Select */}
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs py-1.5 px-3 font-mono font-semibold text-zinc-700 dark:text-zinc-300 focus:outline-none"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>

                {/* Preloaded Samples Select */}
                {SAMPLE_CODES[language] && (
                  <select
                    onChange={(e) => handleSampleSelect(e.target.value)}
                    defaultValue=""
                    className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs py-1.5 px-3 font-mono text-zinc-500 focus:outline-none"
                  >
                    <option value="" disabled>Load Snippet</option>
                    {Object.keys(SAMPLE_CODES[language]).map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Editor Adjustments */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePasteCode}
                  className="px-2.5 py-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-[10px] font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition font-mono text-zinc-700 dark:text-zinc-300"
                >
                  Paste
                </button>
                <label className="px-2.5 py-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-[10px] font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition font-mono text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  Upload File
                  <input
                    type="file"
                    accept=".txt,.py,.java,.cpp,.h,.js,.ts,.go,.rs,.swift,.kt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={() => setCode("")}
                  className="p-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-red-500/10 hover:border-red-500/20 rounded-lg transition"
                  title="Clear Editor"
                >
                  <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-red-500" />
                </button>
              </div>
            </div>

            {/* Monaco wrapper */}
            <div className="flex-1 min-h-0">
              <MonacoEditorWrapper
                value={code}
                onChange={(val) => setCode(val || "")}
                language={language}
                wordWrap={wordWrap}
                fontSize={fontSize}
              />
            </div>

            {/* Compile Action Button */}
            <button
              onClick={handleRunAnalysis}
              disabled={isLoading || !code.trim()}
              className="py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:pointer-events-none text-white rounded-xl font-mono text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 shrink-0"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  COMPILING CODE TO AI ORACLE...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> INITIATE FULL DSA ANALYSIS
                </>
              )}
            </button>
          </Panel>

          {/* PANEL SPLITTER RESIZER */}
          <PanelResizeHandle className="w-1.5 bg-zinc-200/50 hover:bg-violet-500/30 dark:bg-zinc-900 dark:hover:bg-violet-500/30 transition duration-150 cursor-col-resize h-full relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-8 bg-zinc-300 dark:bg-zinc-700 rounded-full"></div>
          </PanelResizeHandle>

          {/* RIGHT PANEL: Dynamic Analysis Panels */}
          <Panel defaultSize={55} minSize={40} className="p-4 flex flex-col h-full bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-900">
            {/* SKELETON LOADER STATE */}
            {isLoading && (
              <div className="flex-1 flex flex-col p-6 space-y-6 h-full overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center pb-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
                  <div className="space-y-1">
                    <h3 className="text-sm font-mono font-bold text-violet-500 uppercase flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-violet-500 rounded-full animate-ping"></div>
                      AI Oracle Streaming...
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-mono">
                      Compiling 24 structured analysis blocks in real-time
                    </p>
                  </div>
                  
                  <span className="text-[10px] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 rounded-full font-mono text-zinc-500 animate-pulse">
                    RECEIVING CHUNKS ({streamText.length} bytes)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-0 overflow-hidden">
                  {/* Left: Checkpoints Checklist */}
                  <div className="space-y-4 max-h-full overflow-y-auto pr-2">
                    <h4 className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
                      Compilation Pipeline
                    </h4>
                    
                    <div className="space-y-2 text-xs font-mono">
                      {[
                        { name: "Algorithmic Overview", key: "overview" },
                        { name: "Line By Line Trace", key: "lineByLine" },
                        { name: "Variables Dry Run", key: "dryRun" },
                        { name: "Code Debugger Audit", key: "debugger" },
                        { name: "Big-O Complexities", key: "complexity" },
                        { name: "Reusable Templates", key: "templates" },
                        { name: "SVG Visual Diagram", key: "visualExplanation" },
                        { name: "Interactive Quiz Mode", key: "quizMode" },
                        { name: "Optimized Refactoring", key: "optimization" },
                      ].map((chk, idx) => {
                        const isDone = streamText.toLowerCase().includes(chk.key.toLowerCase());
                        return (
                          <div
                            key={idx}
                            className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all duration-300 ${
                              isDone
                                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                : "border-zinc-200 dark:border-zinc-800 bg-white/5 opacity-50"
                            }`}
                          >
                            <div className={`w-2 h-2 rounded-full ${isDone ? "bg-emerald-500" : "bg-zinc-400"}`}></div>
                            <span className="font-semibold text-[11px]">{chk.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Scrolling Hacker Terminal */}
                  <div className="md:col-span-2 bg-zinc-950 border border-zinc-900 rounded-xl p-4 flex flex-col h-full overflow-hidden shadow-inner font-mono text-[10px] leading-relaxed text-emerald-400">
                    <div className="flex justify-between items-center text-[9px] text-zinc-500 border-b border-zinc-900 pb-2 mb-2 shrink-0">
                      <span>CONSOLE FEED</span>
                      <span className="animate-pulse">ONLINE</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto whitespace-pre-wrap pr-1 select-none font-mono" id="stream-terminal">
                      {streamText || "> Waiting for Gemini to initialize content stream..."}
                      <span className="inline-block w-1.5 h-3.5 bg-emerald-400 animate-pulse ml-0.5 align-middle"></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ERROR POPUP STATE */}
            {!isLoading && apiError && (
              <div className="flex-1 flex flex-col justify-center items-center p-8 text-center space-y-4">
                <AlertTriangle className="w-12 h-12 text-rose-500 animate-bounce" />
                <h3 className="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">
                  ANALYSIS COMPILE FAILED
                </h3>
                <p className="text-sm text-zinc-500 max-w-md leading-relaxed">
                  {apiError}
                </p>
                <button
                  onClick={handleRunAnalysis}
                  className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-xs font-mono font-bold hover:bg-violet-700 transition shadow"
                >
                  Retry Analysis
                </button>
              </div>
            )}

            {/* WELCOME / EMPTY STATE */}
            {!isLoading && !apiError && !analysisData && (
              <div className="flex-1 flex flex-col justify-center items-center p-8 text-center max-w-md mx-auto space-y-6">
                <div className="p-4 bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/20 rounded-2xl">
                  <Terminal className="w-10 h-10 text-violet-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold font-mono">WORKSPACE CONSOLE</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    Paste your dynamic structures, algorithm steps, recursive boundaries, or trees on the left, then click the execute button to trigger Google Gemini analyzer.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 justify-center text-[10px] font-mono font-medium">
                  <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 rounded">
                    Ctrl + Enter (Analyze)
                  </span>
                  <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 rounded">
                    Word Wrap On
                  </span>
                </div>
              </div>
            )}

            {/* FULLY LOADED RESULTS PANELS */}
            {!isLoading && !apiError && analysisData && (
              <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {/* Result header */}
                <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0 mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold font-mono leading-tight">
                        {analysisData.overview.problemSolved || "Analysis Report"}
                      </h2>
                      <span className={`text-[10px] border px-2 py-0.5 rounded font-mono font-semibold ${
                        analysisData.overview.difficulty === "Easy"
                          ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                          : analysisData.overview.difficulty === "Medium"
                          ? "border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                          : "border-red-500/20 bg-red-500/5 text-red-600 dark:text-red-400"
                      }`}>
                        {analysisData.overview.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 font-mono">
                      Pattern: {analysisData.overview.patternUsed || "Unspecified"}
                    </p>
                  </div>

                  {/* Save/Export widget */}
                  <CodeExport data={analysisData} code={code} language={language} />
                </div>

                {/* Sidebar Navigation + Main Panel */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 min-h-0">
                  {/* Left Tabs Menu Column */}
                  <div className="md:border-r border-zinc-200 dark:border-zinc-800 pr-0 md:pr-4 flex flex-col space-y-3 h-full overflow-hidden shrink-0 min-w-[200px]">
                    <div className="relative shrink-0">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search sections..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl py-1.5 pl-9 pr-3 text-xs font-mono focus:outline-none"
                      />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-1">
                      {filteredTabs.map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2.5 font-mono ${
                            activeTab === tab.id
                              ? "bg-violet-600 text-white"
                              : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900/60"
                          }`}
                        >
                          <span className="shrink-0">{tab.icon}</span>
                          <span className="truncate">{tab.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Tab Content Viewer */}
                  <div className="md:col-span-3 overflow-y-auto h-full pr-1">
                    {/* Render active tabs dynamically */}

                    {/* OVERVIEW */}
                    {activeTab === "overview" && (
                      <div className="space-y-6">
                        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl space-y-3 shadow-sm">
                          <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                            Algorithmic Strategy
                          </h3>
                          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 font-medium">
                            {analysisData.overview.coreIdea}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] font-mono text-zinc-400">PATTERN IDENTIFIED</span>
                            <p className="text-sm font-semibold font-mono text-zinc-800 dark:text-zinc-200">{analysisData.overview.patternUsed}</p>
                          </div>
                          <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] font-mono text-zinc-400">CORE ALGORITHM</span>
                            <p className="text-sm font-semibold font-mono text-zinc-800 dark:text-zinc-200">{analysisData.overview.algorithm}</p>
                          </div>
                        </div>

                        {analysisData.overview.commonUseCases && (
                          <div className="space-y-2">
                            <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">Enterprise Use cases:</h4>
                            <ul className="space-y-1.5 list-disc pl-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                              {analysisData.overview.commonUseCases.map((use, idx) => (
                                <li key={idx}>{use}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* LINE BY LINE */}
                    {activeTab === "lineByLine" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Compiler Breakdown
                        </div>
                        <div className="space-y-4">
                          {analysisData.lineByLine.map((line, idx) => (
                            <div
                              key={idx}
                              className="p-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-3"
                            >
                              <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-900 pb-2">
                                <span className="text-xs font-mono text-violet-500 dark:text-violet-400 font-bold">
                                  Line {line.lineNumber}
                                </span>
                                <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500">
                                  Scope State
                                </span>
                              </div>
                              <pre className="font-mono text-xs text-zinc-800 dark:text-zinc-200 overflow-x-auto whitespace-pre bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80">
                                {line.codeLine}
                              </pre>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-2 pt-2 border-t border-zinc-100/50 dark:border-zinc-900/30">
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">What it does:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{line.explanation}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Why written:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{line.whyWritten}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">If removed:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{line.removedEffect}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Memory footprint:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{line.memoryEffect}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* DRY RUN */}
                    {activeTab === "dryRun" && (
                      <DryRunTable steps={analysisData.dryRun.steps} />
                    )}

                    {/* DEBUGGER */}
                    {activeTab === "debugger" && (
                      <DebuggerPanel errors={analysisData.debugger.errors} />
                    )}

                    {/* COMPLEXITY */}
                    {activeTab === "complexity" && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Time complexity card */}
                          <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-4">
                            <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                              Time Complexity Curves
                            </h3>
                            <div className="space-y-2 font-mono text-sm font-semibold">
                              <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-900">
                                <span className="text-zinc-400">Worst Case:</span>
                                <span className="text-red-500">{analysisData.complexity.time.worst}</span>
                              </div>
                              <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-900">
                                <span className="text-zinc-400">Average Case:</span>
                                <span className="text-amber-500">{analysisData.complexity.time.average}</span>
                              </div>
                              <div className="flex justify-between py-1">
                                <span className="text-zinc-400">Best Case:</span>
                                <span className="text-emerald-500">{analysisData.complexity.time.best}</span>
                              </div>
                            </div>
                            <div className="space-y-1 text-xs mt-3 pt-3 border-t border-zinc-150 dark:border-zinc-900 text-zinc-500 leading-relaxed">
                              <span className="font-semibold text-zinc-600 dark:text-zinc-400">Explanation:</span>
                              <p>{analysisData.complexity.time.why}</p>
                            </div>
                          </div>

                          {/* Space complexity card */}
                          <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-4">
                            <h3 className="text-xs font-mono font-bold text-emerald-500 uppercase">
                              Space Complexity Margin
                            </h3>
                            <div className="space-y-2 font-mono text-sm font-semibold">
                              <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-900">
                                <span className="text-zinc-400">Worst Case:</span>
                                <span className="text-red-500">{analysisData.complexity.space.worst}</span>
                              </div>
                              <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-900">
                                <span className="text-zinc-400">Average Case:</span>
                                <span className="text-amber-500">{analysisData.complexity.space.average}</span>
                              </div>
                              <div className="flex justify-between py-1">
                                <span className="text-zinc-400">Best Case:</span>
                                <span className="text-emerald-500">{analysisData.complexity.space.best}</span>
                              </div>
                            </div>
                            <div className="space-y-1 text-xs mt-3 pt-3 border-t border-zinc-150 dark:border-zinc-900 text-zinc-500 leading-relaxed">
                              <span className="font-semibold text-zinc-600 dark:text-zinc-400">Explanation:</span>
                              <p>{analysisData.complexity.space.why}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* DSA PATTERNS */}
                    {activeTab === "patterns" && (
                      <div className="space-y-6">
                        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl space-y-3 shadow-sm">
                          <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                            Primary Algorithm Blueprint
                          </h3>
                          <div className="text-base font-bold font-mono text-zinc-800 dark:text-zinc-200">
                            {analysisData.patterns.primaryPattern}
                          </div>
                          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 mt-2">
                            {analysisData.patterns.explanation}
                          </p>
                        </div>

                        {analysisData.patterns.secondaryPatterns && analysisData.patterns.secondaryPatterns.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">Auxiliary Patterns Combined:</h4>
                            <div className="flex flex-wrap gap-2">
                              {analysisData.patterns.secondaryPatterns.map((pat, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-mono rounded-lg text-zinc-600 dark:text-zinc-400"
                                >
                                  {pat}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TEMPLATES */}
                    {activeTab === "templates" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Standard Blueprint Code Blocks
                        </div>
                        {analysisData.templates.map((tpl, idx) => (
                          <div
                            key={idx}
                            className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl overflow-hidden shadow-sm"
                          >
                            <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                              <div className="space-y-0.5">
                                <h4 className="text-xs font-bold font-mono">{tpl.name}</h4>
                                <p className="text-[10px] text-zinc-500 leading-normal">{tpl.description}</p>
                              </div>
                              <button
                                onClick={() => handleCopyLangCode(`tpl-${idx}`, tpl.code)}
                                className="flex items-center gap-1.5 text-xs text-violet-500 font-mono font-semibold"
                              >
                                {copiedCodeIdx === `tpl-${idx}` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Copy Template
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="text-xs max-h-[300px] overflow-auto">
                              <SyntaxHighlighter
                                language="cpp"
                                style={atomDark}
                                customStyle={{ margin: 0, background: "#09090b" }}
                              >
                                {tpl.code}
                              </SyntaxHighlighter>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* SIMILAR PROBLEMS */}
                    {activeTab === "similarProblems" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Matching Board Problems
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {analysisData.similarProblems.map((prob, idx) => (
                            <div
                              key={idx}
                              className="p-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm flex flex-col justify-between"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase">
                                    {prob.platform}
                                  </span>
                                  <span className={`text-[9px] border px-1.5 py-0.5 rounded font-mono font-semibold ${
                                    prob.difficulty === "Easy"
                                      ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                      : prob.difficulty === "Medium"
                                      ? "border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                                      : "border-red-500/20 bg-red-500/5 text-red-600 dark:text-red-400"
                                  }`}>
                                    {prob.difficulty}
                                  </span>
                                </div>
                                <h4 className="text-sm font-bold font-mono text-zinc-800 dark:text-zinc-200">
                                  {prob.title}
                                </h4>
                                <p className="text-xs text-zinc-500 leading-relaxed font-sans">
                                  {prob.reason}
                                </p>
                              </div>
                              {prob.link && (
                                <a
                                  href={prob.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-violet-500 font-semibold hover:underline mt-4 font-mono w-fit inline-flex items-center gap-1"
                                >
                                  Solve problem <ChevronRight className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* INTERVIEW QUESTIONS */}
                    {activeTab === "interviewQuestions" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          FAANG Coach Interview Prompts
                        </div>
                        <div className="space-y-4">
                          {analysisData.interviewQuestions.map((q, idx) => (
                            <div
                              key={idx}
                              className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-4"
                            >
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-zinc-400">QUESTION {idx + 1}</span>
                                <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                                  {q.question}
                                </h4>
                              </div>

                              <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-1 text-xs">
                                <span className="font-semibold text-zinc-500 font-mono">Suggested Response:</span>
                                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mt-1">{q.answer}</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Alternative Approach:</span>
                                  <p className="text-zinc-500 leading-relaxed">{q.alternativeApproach}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Follow-up:</span>
                                  <p className="text-zinc-500 leading-relaxed">{q.followUp}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* OPTIMIZATION */}
                    {activeTab === "optimization" && (
                      <div className="space-y-6">
                        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl space-y-3 shadow-sm">
                          <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                            Optimization Analysis
                          </h3>
                          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {analysisData.optimization.explanation}
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-xs font-mono mt-3 pt-3 border-t border-zinc-150 dark:border-zinc-900">
                            <div>
                              <span className="text-zinc-400">Optimized Time:</span>
                              <p className="font-semibold text-emerald-500">{analysisData.optimization.timeComplexity}</p>
                            </div>
                            <div>
                              <span className="text-zinc-400">Optimized Space:</span>
                              <p className="font-semibold text-emerald-500">{analysisData.optimization.spaceComplexity}</p>
                            </div>
                          </div>
                        </div>

                        {analysisData.optimization.optimizedCode && (
                          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl overflow-hidden shadow-sm">
                            <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                              <span className="text-xs font-mono font-bold text-emerald-500">
                                Optimized Execution Blocks
                              </span>
                              <button
                                onClick={() => handleCopyLangCode("opt-code", analysisData.optimization.optimizedCode)}
                                className="flex items-center gap-1.5 text-xs text-violet-500 font-mono font-semibold"
                              >
                                {copiedCodeIdx === "opt-code" ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Copy Code
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="text-xs overflow-auto max-h-[350px]">
                              <SyntaxHighlighter
                                language={language === "c++" ? "cpp" : language}
                                style={atomDark}
                                customStyle={{ margin: 0, background: "#09090b" }}
                              >
                                {analysisData.optimization.optimizedCode}
                              </SyntaxHighlighter>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* OTHER LANGUAGES */}
                    {activeTab === "otherLanguages" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Polyglot Code Translations
                        </div>
                        {analysisData.otherLanguages.map((langData, idx) => (
                          <div
                            key={idx}
                            className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl overflow-hidden shadow-sm"
                          >
                            <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                              <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
                                Translation: {langData.language}
                              </span>
                              <button
                                onClick={() => handleCopyLangCode(`trans-${idx}`, langData.code)}
                                className="flex items-center gap-1.5 text-xs text-violet-500 font-mono font-semibold"
                              >
                                {copiedCodeIdx === `trans-${idx}` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Copy Translation
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="text-xs overflow-auto max-h-[300px]">
                              <SyntaxHighlighter
                                language={langData.language.toLowerCase()}
                                style={atomDark}
                                customStyle={{ margin: 0, background: "#09090b" }}
                              >
                                {langData.code}
                              </SyntaxHighlighter>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* VISUAL EXPLANATION */}
                    {activeTab === "visualExplanation" && (
                      <VisualExplanation
                        svgMarkup={analysisData.visualExplanation.svgMarkup}
                        explanation={analysisData.visualExplanation.explanation}
                      />
                    )}

                    {/* PSEUDOCODE */}
                    {activeTab === "pseudocode" && (
                      <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl overflow-hidden shadow-sm">
                        <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
                            Interview Pseudocode Blueprint
                          </span>
                          <button
                            onClick={() => handleCopyLangCode("pseudo", analysisData.pseudocode.code)}
                            className="flex items-center gap-1.5 text-xs text-violet-500 font-mono font-semibold"
                          >
                            {copiedCodeIdx === "pseudo" ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copy Code
                              </>
                            )}
                          </button>
                        </div>
                        <div className="text-xs overflow-auto max-h-[350px]">
                          <pre className="font-mono text-xs bg-zinc-950 p-4 rounded-lg overflow-x-auto text-zinc-300 border border-zinc-900 leading-relaxed whitespace-pre-wrap">
                            {analysisData.pseudocode.code}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* COMMON MISTAKES */}
                    {activeTab === "commonMistakes" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          DSA Anomaly Catalog
                        </div>
                        <div className="space-y-4">
                          {analysisData.commonMistakes.map((mistake, idx) => (
                            <div
                              key={idx}
                              className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className={`text-[9px] border px-2 py-0.5 rounded font-mono font-semibold ${
                                  mistake.level === "Beginner"
                                    ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                    : mistake.level === "Advanced"
                                    ? "border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                                    : "border-red-500/20 bg-red-500/5 text-red-600 dark:text-red-400"
                                }`}>
                                  {mistake.level}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-zinc-400">PITFALL DETAILS</span>
                                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                                  {mistake.mistake}
                                </p>
                              </div>

                              <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs space-y-1">
                                <span className="font-semibold text-emerald-500 font-mono">Correction:</span>
                                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mt-1">{mistake.correction}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* CHEAT SHEET */}
                    {activeTab === "cheatSheet" && (
                      <div className="space-y-6">
                        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl space-y-4 shadow-sm">
                          <div className="space-y-2">
                            <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                              Executive Analysis Summary
                            </h3>
                            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                              {analysisData.cheatSheet.summary}
                            </p>
                          </div>

                          <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs space-y-1.5">
                            <span className="font-semibold text-violet-500 font-mono">Core Concept Trick:</span>
                            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{analysisData.cheatSheet.keyTakeaway}</p>
                          </div>

                          {analysisData.cheatSheet.tricks && (
                            <div className="space-y-2 pt-2">
                              <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">Speedup Cheats & Hacks:</h4>
                              <ul className="space-y-1.5 list-disc pl-4 text-xs text-zinc-500 leading-relaxed">
                                {analysisData.cheatSheet.tricks.map((trick, idx) => (
                                  <li key={idx}>{trick}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* LEARNING PATH */}
                    {activeTab === "learningPath" && (
                      <div className="space-y-6 max-w-xl mx-auto">
                        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-4">
                          <h3 className="text-xs font-mono font-bold text-violet-500 uppercase">
                            Prerequisites
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {analysisData.learningPath.prerequisites.map((prereq, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold rounded-xl text-zinc-600 dark:text-zinc-400 font-mono"
                              >
                                {prereq}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-4">
                          <h3 className="text-xs font-mono font-bold text-emerald-500 uppercase">
                            Next Learning Steps
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {analysisData.learningPath.nextSteps.map((next, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold rounded-xl text-zinc-600 dark:text-zinc-400 font-mono"
                              >
                                {next}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* EDGE CASES */}
                    {activeTab === "edgeCases" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Boundary & Stress Scenarios
                        </div>
                        <div className="space-y-4">
                          {analysisData.edgeCases.map((edge, idx) => (
                            <div
                              key={idx}
                              className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-3"
                            >
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-zinc-400">EDGE SCENARIO</span>
                                <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                                  {edge.scenario}
                                </h4>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Execution Effect:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{edge.effect}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-semibold text-zinc-500 font-mono">Mitigation Strategy:</span>
                                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{edge.handlingStrategy}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* TEST CASE GENERATOR */}
                    {activeTab === "testCaseGenerator" && (
                      <div className="space-y-6">
                        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
                          Automated Testing Matrices
                        </div>
                        <div className="space-y-4">
                          {analysisData.testCaseGenerator.map((tc, idx) => (
                            <div
                              key={idx}
                              className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm space-y-4"
                            >
                              <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-900">
                                <span className="text-xs font-mono font-bold text-zinc-400">TEST CASE {idx + 1}</span>
                                <span className="text-[10px] border border-violet-500/20 bg-violet-500/5 px-2 py-0.5 rounded font-mono text-violet-500 font-semibold">
                                  {tc.type} Case
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-zinc-400 uppercase">Input parameters:</span>
                                    <button
                                      onClick={() => handleCopyLangCode(`tc-in-${idx}`, tc.input)}
                                      className="text-violet-500 hover:text-violet-600"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                  <pre className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-h-[120px] text-zinc-300">
                                    {tc.input}
                                  </pre>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-zinc-400 uppercase">Expected output:</span>
                                    <button
                                      onClick={() => handleCopyLangCode(`tc-out-${idx}`, tc.expectedOutput)}
                                      className="text-violet-500 hover:text-violet-600"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                  <pre className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-h-[120px] text-zinc-300">
                                    {tc.expectedOutput}
                                  </pre>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* QUIZ MODE */}
                    {activeTab === "quizMode" && (
                      <QuizSection questions={analysisData.quizMode} />
                    )}

                    {/* HINT MODE */}
                    {activeTab === "aiHintMode" && (
                      <HintMode
                        hints={analysisData.aiHintMode.hints}
                        almostThere={analysisData.aiHintMode.almostThere}
                        finalSolution={analysisData.aiHintMode.finalSolution}
                      />
                    )}

                    {/* COMPLEXITY VISUALIZER */}
                    {activeTab === "complexityVisualizer" && (
                      <ComplexityVisualizer points={analysisData.complexityVisualizer.points} />
                    )}

                  </div>
                </div>
              </div>
            )}
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
