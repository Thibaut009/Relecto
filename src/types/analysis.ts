export type IssueType =
  | "orthographe"
  | "grammaire"
  | "typographie"
  | "style"
  | "cohérence";

export interface AnalysisIssue {
  type: IssueType;
  location: string;
  problem: string;
  explanation: string;
  suggestions: string[];
}

export interface AnalysisResult {
  issues: AnalysisIssue[];
  global_feedback: string;
  coherence_notes: string[];
}

export interface AnalyzeRequest {
  text: string;
  documentTitle?: string;
  saveToHistory?: boolean;
}

export interface AnalyzeResponse {
  analysis: AnalysisResult;
  documentId?: string;
  analysisId?: string;
}

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  orthographe: "Orthographe",
  grammaire: "Grammaire",
  typographie: "Typographie",
  style: "Style",
  cohérence: "Cohérence",
};

export const ISSUE_TYPE_COLORS: Record<IssueType, string> = {
  orthographe: "bg-red-100 text-red-800 border-red-200",
  grammaire: "bg-orange-100 text-orange-800 border-orange-200",
  typographie: "bg-yellow-100 text-yellow-800 border-yellow-200",
  style: "bg-blue-100 text-blue-800 border-blue-200",
  cohérence: "bg-purple-100 text-purple-800 border-purple-200",
};
