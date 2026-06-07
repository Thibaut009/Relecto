"use client";

import { useState } from "react";
import { MessageSquare, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IssueCard } from "./IssueCard";
import type { AnalysisResult, IssueType } from "@/types/analysis";
import { ISSUE_TYPE_LABELS } from "@/types/analysis";

interface Props {
  analysis: AnalysisResult;
}

const ALL_TYPES: IssueType[] = ["orthographe", "grammaire", "typographie", "style", "cohérence"];

export function AnalysisResults({ analysis }: Props) {
  const [activeFilter, setActiveFilter] = useState<IssueType | "all">("all");

  const filtered = activeFilter === "all"
    ? analysis.issues
    : analysis.issues.filter((i) => i.type === activeFilter);

  const counts = Object.fromEntries(
    ALL_TYPES.map((t) => [t, analysis.issues.filter((i) => i.type === t).length])
  );

  return (
    <div className="space-y-6">
      {/* Global feedback */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-800 text-sm font-semibold">
            <MessageSquare className="w-4 h-4" />
            Analyse globale
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-blue-900 text-sm leading-relaxed">{analysis.global_feedback}</p>
        </CardContent>
      </Card>

      {/* Coherence notes */}
      {analysis.coherence_notes.length > 0 && (
        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-purple-800 text-sm font-semibold">
              <Info className="w-4 h-4" />
              Notes de cohérence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.coherence_notes.map((note, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-purple-900">
                  <span className="mt-0.5 text-purple-400">•</span>
                  {note}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* No issues */}
      {analysis.issues.length === 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
            <p className="font-medium text-green-800">Aucun point à signaler</p>
            <p className="text-sm text-green-600 mt-1">Le texte ne présente pas de problème détecté.</p>
          </CardContent>
        </Card>
      )}

      {/* Issues */}
      {analysis.issues.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tout ({analysis.issues.length})
            </button>
            {ALL_TYPES.filter((t) => counts[t] > 0).map((type) => (
              <button
                key={type}
                onClick={() => setActiveFilter(type)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeFilter === type
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {ISSUE_TYPE_LABELS[type]} ({counts[type]})
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <AlertTriangle className="w-6 h-6 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Aucun point dans cette catégorie.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((issue, i) => (
                <IssueCard key={i} issue={issue} index={i + 1} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
