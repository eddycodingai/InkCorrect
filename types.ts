
export interface ErrorItem {
  original: string;
  suggestion: string;
  explanation: string;
  type: 'spelling' | 'grammar' | 'punctuation';
  startIndex: number;
  endIndex: number;
}

export interface AnalysisResult {
  transcribedText: string;
  errors: ErrorItem[];
  overallFeedback: string;
  language: 'chinese' | 'english' | 'mixed';
}

export type InputMode = 'image' | 'text';
