export interface AnalysisResponse {
  overview: {
    problemSolved: string;
    coreIdea: string;
    patternUsed: string;
    algorithm: string;
    difficulty: "Easy" | "Medium" | "Hard";
    commonUseCases: string[];
  };
  lineByLine: {
    lineNumber: number;
    codeLine: string;
    explanation: string;
    whyWritten: string;
    removedEffect: string;
    bestPractice: string;
    memoryEffect: string;
  }[];
  dryRun: {
    steps: {
      iteration: string;
      variables: Record<string, string>;
      pointers: Record<string, string>;
      dataStructures: {
        stack?: string[];
        queue?: string[];
        array?: string[];
        hashmap?: Record<string, string>;
        other?: string;
      };
      explanation: string;
    }[];
  };
  debugger: {
    errors: {
      type: "Syntax" | "Logical" | "Runtime" | "Edge Case" | "Memory" | "None";
      description: string;
      culpritLine: number;
      suggestedFix: string;
      fixedCode: string;
    }[];
  };
  complexity: {
    time: {
      best: string;
      average: string;
      worst: string;
      why: string;
    };
    space: {
      best: string;
      average: string;
      worst: string;
      why: string;
    };
  };
  patterns: {
    primaryPattern: string;
    secondaryPatterns: string[];
    explanation: string;
  };
  templates: {
    name: string;
    description: string;
    code: string;
  }[];
  similarProblems: {
    title: string;
    platform: "LeetCode" | "Codeforces" | "AtCoder" | "CodeChef" | "GeeksForGeeks" | "NeetCode" | "Striver Sheet" | "Blind 75" | "Grind 169";
    difficulty: "Easy" | "Medium" | "Hard";
    link: string;
    reason: string;
  }[];
  interviewQuestions: {
    question: string;
    answer: string;
    alternativeApproach: string;
    followUp: string;
  }[];
  optimization: {
    canBeOptimized: boolean;
    explanation: string;
    optimizedCode: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
  otherLanguages: {
    language: string;
    code: string;
  }[];
  visualExplanation: {
    svgMarkup: string; // The generated animated or clean SVG XML
    explanation: string;
  };
  flowchart: {
    mermaidCode: string; // Mermaid flowchart notation
  };
  pseudocode: {
    code: string;
  };
  commonMistakes: {
    level: "Beginner" | "Advanced" | "Pitfall";
    mistake: string;
    correction: string;
  }[];
  flashcards: {
    question: string;
    answer: string;
    memoryTrick: string;
  }[];
  cheatSheet: {
    summary: string;
    keyTakeaway: string;
    tricks: string[];
  };
  learningPath: {
    prerequisites: string[];
    nextSteps: string[];
  };
  edgeCases: {
    scenario: string;
    effect: string;
    handlingStrategy: string;
  }[];
  testCaseGenerator: {
    type: "Normal" | "Edge" | "Worst" | "Stress" | "Hidden" | "Random";
    input: string;
    expectedOutput: string;
  }[];
  quizMode: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  aiHintMode: {
    hints: string[]; // Progressively deeper hints
    almostThere: string;
    finalSolution: string;
  };
  complexityVisualizer: {
    points: { n: number; operations: number; complexityClass: string }[];
  };
}
