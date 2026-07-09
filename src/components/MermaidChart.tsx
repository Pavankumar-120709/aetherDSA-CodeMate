"use client";

import React, { useEffect, useRef, useState } from "react";
import { GitBranch, AlertTriangle } from "lucide-react";
import { useTheme } from "@/app/providers";

interface MermaidChartProps {
  mermaidCode: string;
}

export default function MermaidChart({ mermaidCode }: MermaidChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    if (!mermaidCode || typeof window === "undefined" || !containerRef.current) return;

    // Reset error state
    setError(false);

    // Dynamically import to ensure it works in SSR environments
    import("mermaid")
      .then((m) => {
        const mermaid = m.default;
        
        mermaid.initialize({
          startOnLoad: false,
          theme: theme === "dark" ? "dark" : "default",
          securityLevel: "loose",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
          },
        });

        // Clear container
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        const id = `mermaid-chart-${Math.floor(Math.random() * 100000)}`;
        
        // Clean up the code to verify it has basic structure
        let code = mermaidCode.trim();

        // Strip markdown backticks if they exist
        if (code.startsWith("```")) {
          code = code.replace(/^```mermaid\s*/i, "").replace(/```$/, "");
        }
        code = code.trim();

        // Escape common breaking symbols inside brackets with double quotes to prevent syntax errors
        code = code
          .replace(/<([^>]*?)>/g, "&lt;$1&gt;") // translate tags
          .replace(/([a-zA-Z0-9_-]+)\[(.*?)\]/g, (match, nodeId, label) => {
            if (label.startsWith("\"") && label.endsWith("\"")) return match;
            const cleanLabel = label.replace(/"/g, "'");
            return `${nodeId}["${cleanLabel}"]`;
          })
          .replace(/([a-zA-Z0-9_-]+)\{(.*?)\}/g, (match, nodeId, label) => {
            if (label.startsWith("\"") && label.endsWith("\"")) return match;
            const cleanLabel = label.replace(/"/g, "'");
            return `${nodeId}{"${cleanLabel}"}`;
          });

        if (!code.startsWith("graph") && !code.startsWith("flowchart")) {
          code = `graph TD\n${code}`;
        }

        mermaid
          .render(id, code)
          .then(({ svg }) => {
            if (containerRef.current) {
              containerRef.current.innerHTML = svg;
            }
          })
          .catch((err) => {
            console.error("Mermaid render error:", err);
            setError(true);
          });
      })
      .catch((e) => {
        console.error("Failed to import mermaid module:", e);
        setError(true);
      });
  }, [mermaidCode, theme]);

  if (error) {
    return (
      <div className="p-6 border border-dashed border-red-500/20 rounded-xl bg-red-500/5 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
        <h4 className="text-sm font-semibold font-mono text-red-600 dark:text-red-400">
          FLOWCHART COMPILATION FAIL
        </h4>
        <p className="text-xs text-zinc-500 max-w-md mx-auto">
          The Mermaid interpreter failed to compile the generated flowchart script. Showing raw script below.
        </p>
        <pre className="font-mono text-xs bg-zinc-950 p-4 rounded-lg overflow-x-auto text-left text-zinc-400 border border-zinc-900 whitespace-pre">
          {mermaidCode}
        </pre>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-mono font-bold text-violet-500 bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/20 px-3.5 py-2 rounded-lg w-fit">
        <GitBranch className="w-4 h-4" />
        FLOWCHART RENDERING SYSTEM
      </div>

      <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl overflow-x-auto shadow-inner flex justify-center items-center min-h-[250px]">
        <div
          ref={containerRef}
          className="w-full flex justify-center items-center [&_svg]:max-w-full [&_svg]:h-auto [&_rect]:rx-2 [&_rect]:ry-2"
        />
      </div>
    </div>
  );
}
