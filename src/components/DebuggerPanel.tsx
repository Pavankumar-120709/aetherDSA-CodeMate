"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle, Bug, ShieldAlert, Sparkles, Copy, Check } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface CodeError {
  type: "Syntax" | "Logical" | "Runtime" | "Edge Case" | "Memory" | "None";
  description: string;
  culpritLine: number;
  suggestedFix: string;
  fixedCode: string;
}

interface DebuggerPanelProps {
  errors: CodeError[];
}

export default function DebuggerPanel({ errors }: DebuggerPanelProps) {
  const [selectedErrorIdx, setSelectedErrorIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  // Filter out any empty/None entries if there are actual bugs
  const activeErrors = errors.filter((e) => e.type !== "None" && e.description);

  if (activeErrors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-emerald-500/20 rounded-xl bg-emerald-500/5">
        <CheckCircle className="w-12 h-12 text-emerald-500 mb-4 animate-pulse" />
        <h3 className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
          NO DEFECTS DETECTED
        </h3>
        <p className="text-sm text-zinc-500 max-w-md mt-1">
          Your code syntax appears clean. Memory buffers, pointer bindings, and array boundaries comply with safety margins.
        </p>
      </div>
    );
  }

  const activeError = activeErrors[selectedErrorIdx];

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const getErrorIcon = (type: string) => {
    switch (type) {
      case "Syntax":
        return <Bug className="w-5 h-5 text-red-500" />;
      case "Logical":
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "Runtime":
        return <ShieldAlert className="w-5 h-5 text-rose-500" />;
      case "Memory":
        return <ShieldAlert className="w-5 h-5 text-violet-500" />;
      default:
        return <Sparkles className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-[500px]">
      {/* Left panel: Bug checklist */}
      <div className="lg:border-r border-zinc-200 dark:border-zinc-800 pr-0 lg:pr-6 space-y-3 max-h-[500px] overflow-y-auto">
        <div className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider mb-2">
          Defects Catalog ({activeErrors.length})
        </div>
        {activeErrors.map((err, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedErrorIdx(idx)}
            className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 shadow-sm ${
              selectedErrorIdx === idx
                ? "border-violet-500 bg-violet-50/50 dark:bg-violet-950/15"
                : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <div className="mt-0.5">{getErrorIcon(err.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold font-mono text-zinc-800 dark:text-zinc-200">
                  {err.type} Error
                </span>
                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-zinc-500">
                  Line {err.culpritLine}
                </span>
              </div>
              <p className="text-xs text-zinc-500 truncate mt-1">
                {err.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Right panel: Bug details & suggested fix */}
      <div className="lg:col-span-2 space-y-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <span className="text-xs font-mono font-bold text-zinc-500 uppercase">
                Defect Diagnosis
              </span>
              <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100 font-mono mt-0.5">
                {activeError.type} Anomaly on line {activeError.culpritLine}
              </h3>
            </div>
            <span className="text-xs bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full font-semibold font-mono">
              High Priority
            </span>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold text-zinc-400">Description:</h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {activeError.description}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold text-zinc-400">Suggested Correction:</h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {activeError.suggestedFix}
            </p>
          </div>
        </div>

        {activeError.fixedCode && (
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-md mt-4">
            <div className="flex justify-between items-center bg-zinc-100 dark:bg-zinc-900 px-4 py-2 border-b border-zinc-200 dark:border-zinc-800">
              <span className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-400">
                Corrected Reference Code
              </span>
              <button
                onClick={() => handleCopyCode(activeError.fixedCode)}
                className="flex items-center gap-1 text-xs text-violet-500 hover:text-violet-600 font-mono font-semibold"
              >
                {copied ? (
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
            <div className="text-xs overflow-auto max-h-[220px]">
              <SyntaxHighlighter
                language="cpp"
                style={atomDark}
                customStyle={{ margin: 0, background: "#09090b" }}
              >
                {activeError.fixedCode}
              </SyntaxHighlighter>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
