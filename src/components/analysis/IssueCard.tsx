"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AnalysisIssue } from "@/types/analysis";
import { ISSUE_TYPE_LABELS, ISSUE_TYPE_COLORS } from "@/types/analysis";

interface Props {
  issue: AnalysisIssue;
  index: number;
}

export function IssueCard({ issue, index }: Props) {
  const [expanded, setExpanded] = useState(true);
  const [chosen, setChosen] = useState<string | null>(null);

  const colorClass = ISSUE_TYPE_COLORS[issue.type] ?? "bg-slate-100 text-slate-800 border-slate-200";

  return (
    <Card className="border-slate-200 overflow-hidden">
      <div
        className="flex items-start justify-between px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3">
          <span className="text-xs font-mono text-slate-400 mt-0.5 w-5 shrink-0">{index}.</span>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className={`text-xs border ${colorClass}`}>
                {ISSUE_TYPE_LABELS[issue.type]}
              </Badge>
              {chosen && (
                <span className="text-xs text-green-600 font-medium">✓ Option choisie</span>
              )}
            </div>
            <p className="text-sm font-medium text-slate-900">{issue.problem}</p>
          </div>
        </div>
        <button className="text-slate-400 shrink-0 mt-0.5">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <CardContent className="px-5 pb-5 pt-0 border-t border-slate-100">
          {/* Location */}
          <div className="flex items-start gap-2 bg-slate-50 rounded-lg px-3 py-2.5 mb-4">
            <Quote className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-600 italic leading-relaxed">{issue.location}</p>
          </div>

          {/* Explanation */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Règle & explication
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{issue.explanation}</p>
          </div>

          {/* Suggestions */}
          {issue.suggestions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Options proposées — à vous de choisir
              </p>
              <div className="flex flex-wrap gap-2">
                {issue.suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setChosen(chosen === s ? null : s)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                      chosen === s
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Cliquez pour noter votre préférence. Aucune modification automatique n&apos;est appliquée.
              </p>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
