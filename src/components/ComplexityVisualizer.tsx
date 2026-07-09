"use client";

import React from "react";
import { TrendingUp, Activity } from "lucide-react";

interface ComplexityPoint {
  n: number;
  operations: number;
  complexityClass: string;
}

interface ComplexityVisualizerProps {
  points: ComplexityPoint[];
}

export default function ComplexityVisualizer({ points }: ComplexityVisualizerProps) {
  // SVG size parameters
  const width = 500;
  const height = 300;
  const padding = 40;

  // Coordinate conversion helper
  // x: 0 to 100 -> padding to width - padding
  // y: 0 to 100 -> height - padding to padding
  const getX = (val: number) => padding + (val / 100) * (width - 2 * padding);
  const getY = (val: number) => height - padding - (val / 100) * (height - 2 * padding);

  // Generate standard mathematical curves mapped to our coordinates
  const getConstantPath = () => `M ${getX(0)} ${getY(10)} L ${getX(100)} ${getY(10)}`;
  const getLogNPath = () => {
    let path = `M ${getX(0)} ${getY(0)}`;
    for (let x = 1; x <= 100; x += 5) {
      const y = Math.min(95, 12 * Math.log2(x + 1));
      path += ` L ${getX(x)} ${getY(y)}`;
    }
    return path;
  };
  const getLinearPath = () => `M ${getX(0)} ${getY(0)} L ${getX(100)} ${getY(70)}`;
  const getLinearithmicPath = () => {
    let path = `M ${getX(0)} ${getY(0)}`;
    for (let x = 1; x <= 100; x += 5) {
      const y = Math.min(95, (x * Math.log2(x + 1)) / 7);
      path += ` L ${getX(x)} ${getY(y)}`;
    }
    return path;
  };
  const getQuadraticPath = () => {
    let path = `M ${getX(0)} ${getY(0)}`;
    for (let x = 0; x <= 100; x += 5) {
      const y = Math.min(95, Math.pow(x, 2) / 100);
      path += ` L ${getX(x)} ${getY(y)}`;
    }
    return path;
  };

  // Safe parsing for user points (norm and map values)
  const normalizedPoints = (points || []).map((pt, idx) => {
    // Standardize input 'n' to 0-100 range
    const maxN = Math.max(...points.map((p) => p.n), 1);
    const maxOps = Math.max(...points.map((p) => p.operations), 1);
    
    const xVal = (pt.n / maxN) * 90 + 5; // offset slightly
    const yVal = (pt.operations / maxOps) * 80 + 5;
    
    return {
      x: getX(xVal),
      y: getY(yVal),
      n: pt.n,
      ops: pt.operations,
    };
  });

  const getPointsPath = () => {
    if (normalizedPoints.length === 0) return "";
    return `M ${normalizedPoints[0].x} ${normalizedPoints[0].y} ` + 
      normalizedPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
  };

  // Determine current class color
  const userComplexity = points?.[0]?.complexityClass || "O(n)";

  return (
    <div className="space-y-6">
      {/* Legend Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-violet-500" />
          <span className="text-sm font-semibold font-mono text-zinc-800 dark:text-zinc-200">
            Complexity Classification: <span className="text-violet-500">{userComplexity}</span>
          </span>
        </div>
        
        <div className="flex items-center gap-3 text-[10px] font-mono font-medium">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-emerald-500"></span> O(1)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-cyan-500"></span> O(log n)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-amber-500"></span> O(n)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-rose-500"></span> O(n log n)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-red-600"></span> O(n²)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 border-t-2 border-dashed border-violet-500"></span> Current Code</span>
        </div>
      </div>

      {/* SVG Coordinate Grid */}
      <div className="p-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-inner relative flex justify-center items-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[500px] h-auto overflow-visible select-none"
        >
          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="var(--border)" strokeWidth={1} />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--border)" strokeWidth={1} />
          
          <line x1={padding} y1={getY(25)} x2={width - padding} y2={getY(25)} stroke="var(--border)" strokeDasharray="3 3" opacity={0.3} />
          <line x1={padding} y1={getY(50)} x2={width - padding} y2={getY(50)} stroke="var(--border)" strokeDasharray="3 3" opacity={0.3} />
          <line x1={padding} y1={getY(75)} x2={width - padding} y2={getY(75)} stroke="var(--border)" strokeDasharray="3 3" opacity={0.3} />

          {/* Reference Curves */}
          <path d={getConstantPath()} fill="none" stroke="#10b981" strokeWidth={1.5} opacity={0.8} />
          <path d={getLogNPath()} fill="none" stroke="#06b6d4" strokeWidth={1.5} opacity={0.8} />
          <path d={getLinearPath()} fill="none" stroke="#f59e0b" strokeWidth={1.5} opacity={0.8} />
          <path d={getLinearithmicPath()} fill="none" stroke="#f43f5e" strokeWidth={1.5} opacity={0.8} />
          <path d={getQuadraticPath()} fill="none" stroke="#dc2626" strokeWidth={1.5} opacity={0.8} />

          {/* User code complexity curve */}
          {normalizedPoints.length > 1 && (
            <path
              d={getPointsPath()}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth={3}
              strokeDasharray="4 4"
              className="animate-pulse"
            />
          )}

          {/* User code plotting dots */}
          {normalizedPoints.map((pt, idx) => (
            <g key={idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={6}
                className="fill-violet-500 stroke-white dark:stroke-zinc-950 stroke-2 drop-shadow-md cursor-pointer hover:r-8 transition-all"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={12}
                className="fill-transparent stroke-violet-500/30 stroke-1 animate-ping"
              />
            </g>
          ))}

          {/* Y Axis Label */}
          <text
            x={padding - 10}
            y={padding + 10}
            transform={`rotate(-90 ${padding - 10} ${padding + 10})`}
            textAnchor="end"
            className="fill-zinc-400 font-mono text-[9px]"
          >
            Operations count
          </text>
          {/* X Axis Label */}
          <text
            x={width - padding}
            y={height - padding + 15}
            textAnchor="end"
            className="fill-zinc-400 font-mono text-[9px]"
          >
            Input Size (n)
          </text>
        </svg>
      </div>

      {/* Explanatory text */}
      <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-3">
        <Activity className="w-5 h-5 text-violet-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h4 className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300 uppercase">
            Growth Curve Analytics
          </h4>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            The chart plots operations growth relative to inputs. While standard Big-O classes depict theoretical upper bounds, the plotted points represent code iterations based on branching conditions and nested loops.
          </p>
        </div>
      </div>
    </div>
  );
}
