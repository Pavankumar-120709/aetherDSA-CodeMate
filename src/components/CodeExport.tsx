"use client";

import React, { useState } from "react";
import { Download, FileText, Clipboard, Printer, Check } from "lucide-react";
import { AnalysisResponse } from "@/types/analysis";

interface CodeExportProps {
  data: AnalysisResponse;
  code: string;
  language: string;
}

export default function CodeExport({ data, code, language }: CodeExportProps) {
  const [copied, setCopied] = useState(false);

  const generateMarkdown = () => {
    let md = `# DSA Tutor & Code Analysis Report\n\n`;
    md += `**Language:** ${language}\n`;
    md += `**Difficulty:** ${data.overview.difficulty}\n\n`;

    md += `## 1. Overview\n`;
    md += `**Problem:** ${data.overview.problemSolved}\n`;
    md += `**Core Idea:** ${data.overview.coreIdea}\n`;
    md += `**Pattern:** ${data.overview.patternUsed}\n`;
    md += `**Algorithm:** ${data.overview.algorithm}\n\n`;

    md += `## 2. Line by Line Explanation\n`;
    data.lineByLine.forEach((line) => {
      md += `### Line ${line.lineNumber}: \`${line.codeLine.trim()}\`\n`;
      md += `- **What it does:** ${line.explanation}\n`;
      md += `- **Why write it:** ${line.whyWritten}\n`;
      md += `- **Memory effect:** ${line.memoryEffect}\n\n`;
    });

    md += `## 3. Complexity Analysis\n`;
    md += `- **Time Complexity:** Worst: ${data.complexity.time.worst} | Avg: ${data.complexity.time.average} | Best: ${data.complexity.time.best}\n`;
    md += `- **Time Why:** ${data.complexity.time.why}\n`;
    md += `- **Space Complexity:** Worst: ${data.complexity.space.worst} | Avg: ${data.complexity.space.average} | Best: ${data.complexity.space.best}\n`;
    md += `- **Space Why:** ${data.complexity.space.why}\n\n`;

    md += `## 4. Pseudocode\n\`\`\`\n${data.pseudocode.code}\n\`\`\`\n\n`;

    md += `## 5. Optimized Version\n\`\`\`${language}\n${data.optimization.optimizedCode}\n\`\`\`\n`;
    md += `- **Complexity:** Time: ${data.optimization.timeComplexity} | Space: ${data.optimization.spaceComplexity}\n\n`;

    return md;
  };

  const handleCopyClipboard = async () => {
    try {
      const text = generateMarkdown();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const downloadFile = (content: string, filename: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    const md = generateMarkdown();
    downloadFile(md, `dsa-analysis-${Date.now()}.md`, "text/markdown");
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    downloadFile(jsonStr, `dsa-analysis-${Date.now()}.json`, "application/json");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={handleCopyClipboard}
        className="px-4 py-2 text-xs border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-center gap-2 font-semibold font-mono text-zinc-700 dark:text-zinc-300"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied Report
          </>
        ) : (
          <>
            <Clipboard className="w-3.5 h-3.5" /> Copy Markdown
          </>
        )}
      </button>

      <button
        onClick={handleExportMarkdown}
        className="px-4 py-2 text-xs border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-center gap-2 font-semibold font-mono text-zinc-700 dark:text-zinc-300"
      >
        <FileText className="w-3.5 h-3.5 text-violet-500" /> Save Markdown
      </button>

      <button
        onClick={handleExportJSON}
        className="px-4 py-2 text-xs border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-center gap-2 font-semibold font-mono text-zinc-700 dark:text-zinc-300"
      >
        <Download className="w-3.5 h-3.5 text-sky-500" /> Save JSON
      </button>

      <button
        onClick={handlePrint}
        className="px-4 py-2 text-xs border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-center gap-2 font-semibold font-mono text-zinc-700 dark:text-zinc-300"
      >
        <Printer className="w-3.5 h-3.5 text-amber-500" /> Print PDF
      </button>
    </div>
  );
}
