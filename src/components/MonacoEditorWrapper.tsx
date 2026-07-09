"use client";

import React, { useEffect, useState } from "react";
import Editor, { useMonaco } from "@monaco-editor/react";
import { useTheme } from "@/app/providers";

interface MonacoEditorWrapperProps {
  value: string;
  onChange: (val: string | undefined) => void;
  language: string;
  wordWrap: boolean;
  fontSize: number;
}

export default function MonacoEditorWrapper({
  value,
  onChange,
  language,
  wordWrap,
  fontSize,
}: MonacoEditorWrapperProps) {
  const { theme } = useTheme();
  const monaco = useMonaco();
  const [editorTheme, setEditorTheme] = useState("vs-dark");

  useEffect(() => {
    setEditorTheme(theme === "dark" ? "vs-dark" : "light");
  }, [theme]);

  useEffect(() => {
    if (monaco) {
      // Customize theme configurations if needed
      monaco.editor.defineTheme("custom-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#0a0a0a", // Match dark mode custom color
        },
      });
      if (theme === "dark") {
        setEditorTheme("custom-dark");
      }
    }
  }, [monaco, theme]);

  const handleEditorChange = (val: string | undefined) => {
    onChange(val);
  };

  return (
    <div className="w-full h-full border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden relative shadow-inner">
      <Editor
        height="100%"
        width="100%"
        language={language === "c++" ? "cpp" : language}
        theme={editorTheme}
        value={value}
        onChange={handleEditorChange}
        loading={
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 gap-3">
            <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-mono tracking-wider animate-pulse">
              LOADING COMPILER SHELL...
            </span>
          </div>
        }
        options={{
          fontSize,
          minimap: { enabled: false },
          wordWrap: wordWrap ? "on" : "off",
          automaticLayout: true,
          fontFamily: "var(--font-mono)",
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          padding: { top: 12, bottom: 12 },
          scrollbar: {
            vertical: "auto",
            horizontal: "auto",
            useShadows: false,
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          },
        }}
      />
    </div>
  );
}
