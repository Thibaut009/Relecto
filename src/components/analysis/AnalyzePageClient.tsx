"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { AnalysisResults } from "./AnalysisResults";
import type { AnalysisResult } from "@/types/analysis";
import { countWords } from "@/lib/utils";

const schema = z.object({
  text: z.string().min(10, "Minimum 10 caractères.").max(50000, "Maximum 50 000 caractères."),
  documentTitle: z.string().optional(),
  saveToHistory: z.boolean().default(true),
});

type FormValues = z.infer<typeof schema>;

export function AnalyzePageClient() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { saveToHistory: true },
  });

  const text = watch("text") ?? "";
  const wordCount = countWords(text);

  const onSubmit = async (data: FormValues) => {
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erreur lors de l'analyse.");
        return;
      }
      setResult(json.analysis);
    } catch {
      setError("Erreur réseau. Vérifiez votre connexion.");
    }
  };

  const handleReset = () => {
    reset();
    setResult(null);
    setError(null);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Analyser un texte</h1>
        <p className="text-slate-500 mt-1">
          L&apos;IA signale les problèmes et propose des options. Vous décidez.
        </p>
      </div>

      {!result ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              Titre du document <span className="text-slate-400">(optionnel)</span>
            </label>
            <Input
              placeholder="Ex : Article magazine n°12, Rapport annuel..."
              {...register("documentTitle")}
            />
          </div>

          {/* Text */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700">
                Texte à analyser
              </label>
              <span className="text-xs text-slate-400">{wordCount} mot{wordCount > 1 ? "s" : ""}</span>
            </div>
            <Textarea
              placeholder="Collez ici le texte à analyser..."
              className="min-h-[320px] resize-y font-mono text-sm leading-relaxed"
              {...register("text")}
            />
            {errors.text && (
              <p className="text-red-500 text-xs mt-1">{errors.text.message}</p>
            )}
          </div>

          {/* Save option */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="saveToHistory"
              className="rounded border-slate-300"
              {...register("saveToHistory")}
              defaultChecked
            />
            <label htmlFor="saveToHistory" className="text-sm text-slate-600">
              Sauvegarder dans l&apos;historique
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting || !text.trim()}
            className="w-full h-12 text-base"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyser le texte
              </>
            )}
          </Button>

          <p className="text-xs text-slate-400 text-center">
            L&apos;IA propose, vous décidez. Aucune correction n&apos;est appliquée automatiquement.
          </p>
        </form>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-slate-900">Résultats de l&apos;analyse</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {result.issues.length} point{result.issues.length > 1 ? "s" : ""} signalé{result.issues.length > 1 ? "s" : ""}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
              Nouveau texte
            </Button>
          </div>
          <AnalysisResults analysis={result} />
        </div>
      )}
    </div>
  );
}
