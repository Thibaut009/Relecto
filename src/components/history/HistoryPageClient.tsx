"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FileText, ArrowRight, Trash2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, truncate } from "@/lib/utils";

interface DocumentSummary {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  analyses: { id: string; issueCount: number; createdAt: string }[];
}

export function HistoryPageClient() {
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/documents?limit=50");
      const data = await res.json();
      setDocs(data.documents ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setError("Impossible de charger l'historique.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce document et toutes ses analyses ?")) return;
    setDeleting(id);
    try {
      await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
      setDocs((prev) => prev.filter((d) => d.id !== id));
      setTotal((t) => t - 1);
    } catch {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Historique</h1>
          <p className="text-slate-500 mt-1">
            {total} document{total > 1 ? "s" : ""} analysé{total > 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/analyze">
          <Button size="sm">Nouvelle analyse</Button>
        </Link>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-3 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {!loading && !error && docs.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-medium">Aucun document pour l&apos;instant</p>
          <Link href="/analyze" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
            Analyser votre premier texte
          </Link>
        </div>
      )}

      {!loading && docs.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {docs.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 group">
              <Link href={`/history/${doc.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{doc.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{truncate(doc.content, 70)}</p>
                </div>
              </Link>
              <div className="flex items-center gap-3 ml-4 shrink-0">
                {doc.analyses[0] && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                    {doc.analyses[0].issueCount} pt{doc.analyses[0].issueCount > 1 ? "s" : ""}
                  </span>
                )}
                <span className="text-xs text-slate-400">{formatDate(doc.createdAt)}</span>
                <Link href={`/history/${doc.id}`} className="text-slate-300 hover:text-slate-600">
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(doc.id)}
                  disabled={deleting === doc.id}
                  className="text-slate-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  {deleting === doc.id
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Trash2 className="w-4 h-4" />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
