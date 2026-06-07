"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, AlertCircle, FileText } from "lucide-react";
import { AnalysisResults } from "@/components/analysis/AnalysisResults";
import { formatDate } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis";

interface FullDocument {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  analyses: {
    id: string;
    globalFeedback: string;
    coherenceNotes: string[];
    issueCount: number;
    createdAt: string;
    issues: {
      type: string;
      location: string;
      problem: string;
      explanation: string;
      suggestions: string[];
    }[];
  }[];
}

function mapToAnalysisResult(analysis: FullDocument["analyses"][0]): AnalysisResult {
  return {
    global_feedback: analysis.globalFeedback,
    coherence_notes: analysis.coherenceNotes,
    issues: analysis.issues.map((i) => ({
      type: i.type === "coherence" ? "cohérence" : (i.type as AnalysisResult["issues"][0]["type"]),
      location: i.location,
      problem: i.problem,
      explanation: i.explanation,
      suggestions: i.suggestions,
    })),
  };
}

export function DocumentDetailClient({ documentId }: { documentId: string }) {
  const [doc, setDoc] = useState<FullDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/documents/${documentId}`);
        if (!res.ok) throw new Error("Document introuvable");
        const data = await res.json();
        setDoc(data.document);
      } catch {
        setError("Impossible de charger ce document.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [documentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-3 rounded-lg">
        <AlertCircle className="w-4 h-4" />
        {error ?? "Document introuvable."}
      </div>
    );
  }

  const analysis = doc.analyses[selectedAnalysis];

  return (
    <div>
      <Link
        href="/history"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour à l&apos;historique
      </Link>

      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5 text-slate-500" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{doc.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">Analysé le {formatDate(doc.createdAt)}</p>
        </div>
      </div>

      {/* Analysis selector */}
      {doc.analyses.length > 1 && (
        <div className="flex gap-2 mb-6">
          {doc.analyses.map((a, i) => (
            <button
              key={a.id}
              onClick={() => setSelectedAnalysis(i)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                selectedAnalysis === i
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
              }`}
            >
              Analyse {i + 1} — {formatDate(a.createdAt)}
            </button>
          ))}
        </div>
      )}

      {/* Original text preview */}
      <details className="mb-6 bg-slate-50 rounded-xl border border-slate-200">
        <summary className="px-5 py-3 text-sm font-medium text-slate-700 cursor-pointer">
          Voir le texte original
        </summary>
        <div className="px-5 pb-4">
          <p className="text-sm text-slate-600 leading-relaxed font-mono whitespace-pre-wrap">
            {doc.content}
          </p>
        </div>
      </details>

      {analysis ? (
        <AnalysisResults analysis={mapToAnalysisResult(analysis)} />
      ) : (
        <p className="text-slate-400 text-sm">Aucune analyse disponible.</p>
      )}
    </div>
  );
}
