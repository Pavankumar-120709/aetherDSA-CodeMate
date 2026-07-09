# AetherDSA - Premium AI DSA Tutor & Code Analyzer

AetherDSA is a production-grade, highly polished AI-powered Data Structures and Algorithms tutor. By pasting any raw code snippet in major programming languages, students and developers receive a comprehensive 24-section analysis report covering algorithmic strategy, line-by-line compiler walkthroughs, step-by-step memory dry runs, optimization recommendations, similar LeetCode/Codeforces questions, progressive tutor hints, interactive quizzes, dynamic SVG diagrams, and Mermaid flowcharts.

This project is built using Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Monaco Editor, and Google's Gemini 2.5 Flash API (100% free with local API keys).

---

## Key Features

1. **Overview & Analysis**: Understand the problem solved, algorithm type, complexity difficulty, and enterprise use cases.
2. **Line By Line Explanation**: Complete statement breakdown mapping memory allocations and safety bounds.
3. **Interactive Dry Run**: Step-by-step variable, index, stack, and queue memory layout simulator.
4. **Defect Debugger**: Side-by-side comparison of runtime bugs, syntax anomalies, and edge cases.
5. **Growth Curve Visualization**: Plotted operations curves comparing your code to standard Big-O classes.
6. **Multi-Language Translations**: Full translation blocks to C++, Java, Rust, Go, Python, and Swift.
7. **Dynamic SVG Vector Diagrams**: Responsive, interactive, animated SVGs depicting memory modifications.
8. **Guided Hint Mode**: Clues revealed step-by-step to coach developers without spoiling the solution.
9. **Interactive Quiz Mode**: Dynamic multiple-choice questions scored with confetti completions.
10. **Report Exporting**: Instantly copy markdown, save report files, or print printable PDF sheets.

---

## Folder Structure

```
dsa-tutor-code-analyzer/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── analyze/
│   │   │       └── route.ts        # Next.js API route query handler
│   │   ├── globals.css             # Styles, animations & scrollbars
│   │   ├── layout.tsx              # HTML Shell & metadata providers
│   │   ├── page.tsx                # SaaS Landing page
│   │   ├── providers.tsx           # Context theme & toasts
│   │   └── dashboard/
│   │       └── page.tsx            # Main editor & analysis panels workspace
│   ├── components/
│   │   ├── MonacoEditorWrapper.tsx # Monaco compiler setup
│   │   ├── DryRunTable.tsx         # Sequenced dry run visualizer
│   │   ├── DebuggerPanel.tsx       # Bug comparison table
│   │   ├── VisualExplanation.tsx   # SVG graph container
│   │   ├── MermaidChart.tsx        # Mermaid flowchart renderer
│   │   ├── ComplexityVisualizer.tsx# Custom SVG Big-O coordinator
│   │   ├── QuizSection.tsx         # MCQ quiz runner
│   │   ├── HintMode.tsx            # Clue disclosure board
│   │   ├── Flashcards.tsx          # Study cards flip deck
│   │   ├── CodeExport.tsx          # Report saves & print utilities
│   │   └── ThemeToggle.tsx         # Sun/Moon switcher
│   ├── lib/
│   │   └── gemini.ts               # Gemini client & AI prompts
│   └── types/
│       └── analysis.ts             # Strong interfaces for responses
├── tailwind.config.ts              # Custom layouts & variables
├── tsconfig.json                   # TypeScript compiler properties
├── package.json                    # Project packages & metadata
└── .env.example                    # Environment key placeholders
```

---

## Local Installation Guide

### Prerequisites
Make sure you have **Node.js 18.x or 20.x** installed.

### 1. Clone or Extract the Workspace
Navigate to the directory `d:\code analyzer` where the source files reside.

### 2. Install Project Dependencies
Run the command below in your local terminal:
```bash
npm install
```

### 3. Provision Environment Credentials
Create a `.env.local` file in the root directory:
```bash
cp .env.example .env.local
```
Open `.env.local` and add your Google Gemini API Key:
```env
GEMINI_API_KEY=AIzaSy...Your_Free_Key
```
*(Get a free API key from [Google AI Studio](https://aistudio.google.com/))*

### 4. Boot up the Development Server
Execute the developer runtime script:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to start using the workspace.

---

## Vercel One-Click Deployment Guide

This project is optimized to run on **Vercel's Serverless Hosting Platform** under the free plan:

1. **Host Source Code**: Push the files to a repository on GitHub, GitLab, or Bitbucket.
2. **Import Project**: Log in to [Vercel](https://vercel.com/) and click **Add New** -> **Project**. Select your code repository.
3. **Configure Environment Variable**:
   - Under **Environment Variables**, add:
     - Name: `GEMINI_API_KEY`
     - Value: *(your actual Gemini API key)*
4. **Deploy**: Click **Deploy**. Next.js serverless route endpoints will be configured and deployed instantly.
