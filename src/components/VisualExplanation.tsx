"use client";

import React, { useRef, useEffect } from "react";
import { Sparkles, Eye, Info } from "lucide-react";

interface VisualExplanationProps {
  svgMarkup: string;
  explanation: string;
}

export default function VisualExplanation({
  svgMarkup,
  explanation,
}: VisualExplanationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If the SVG contains animate tags, we can trigger them
    if (containerRef.current) {
      const svgs = containerRef.current.getElementsByTagName("svg");
      if (svgs.length > 0) {
        const svg = svgs[0];
        svg.setAttribute("width", "100%");
        svg.setAttribute("height", "100%");
        svg.classList.add("w-full", "h-auto");
      }
    }
  }, [svgMarkup]);

  if (!svgMarkup) {
    return (
      <div className="p-8 text-center text-zinc-500 font-mono">
        No visual vector graph generated for this DSA snippet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex items-center gap-2 text-xs font-mono font-bold text-violet-500 bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/20 px-3.5 py-2 rounded-lg w-fit">
        <Sparkles className="w-4 h-4 animate-spin" />
        DYNAMIC SVG GRAPH GENERATED
      </div>

      {/* SVG Canvas Board */}
      <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-inner relative flex justify-center items-center min-h-[300px] overflow-hidden">
        {/* Animated background graph sheet */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-50/50 via-white to-white dark:from-zinc-900/10 dark:via-zinc-950 dark:to-zinc-950 -z-10"></div>
        
        <div
          ref={containerRef}
          className="w-full flex justify-center items-center [&_svg]:max-w-full [&_svg]:max-h-[320px] transition-transform hover:scale-[1.02] duration-300"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      </div>

      {/* Narrative Card */}
      <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-3">
        <Info className="w-5 h-5 text-violet-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h4 className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300 uppercase">
            Diagram Walkthrough
          </h4>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {explanation}
          </p>
        </div>
      </div>
    </div>
  );
}
