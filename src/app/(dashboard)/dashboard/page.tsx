import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, truncate } from "@/lib/utils";
import { ArrowRight, FileText, TrendingUp, AlertCircle, Plus } from "lucide-react";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      documents: {
        include: {
          analyses: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { issueCount: true, createdAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  const stats = user
    ? {
        totalDocs: await prisma.document.count({ where: { userId: user.id } }),
        totalAnalyses: await prisma.analysis.count({
          where: { document: { userId: user.id } },
        }),
        totalIssues: await prisma.issue.count({
          where: { analysis: { document: { userId: user.id } } },
        }),
      }
    : { totalDocs: 0, totalAnalyses: 0, totalIssues: 0 };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Bienvenue sur Relecto</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Documents analysés", value: stats.totalDocs, icon: FileText, color: "text-blue-600 bg-blue-100" },
          { label: "Analyses réalisées", value: stats.totalAnalyses, icon: TrendingUp, color: "text-green-600 bg-green-100" },
          { label: "Points signalés", value: stats.totalIssues, icon: AlertCircle, color: "text-orange-600 bg-orange-100" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick action */}
      <div className="bg-blue-600 rounded-xl p-6 mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-lg">Analyser un nouveau texte</h2>
          <p className="text-blue-200 text-sm mt-1">Collez votre texte et obtenez une analyse détaillée en quelques secondes.</p>
        </div>
        <Link
          href="/analyze"
          className="flex items-center gap-2 bg-white text-blue-600 px-5 py-2.5 rounded-lg font-medium hover:bg-blue-50 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Nouvelle analyse
        </Link>
      </div>

      {/* Recent documents */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Documents récents</h2>
          <Link href="/history" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            Voir tout <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {!user?.documents.length ? (
          <div className="px-6 py-12 text-center text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>Aucun document analysé pour l&apos;instant.</p>
            <Link href="/analyze" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
              Analyser votre premier texte
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {user.documents.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/history/${doc.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{doc.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {truncate(doc.content, 60)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    {doc.analyses[0] && (
                      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                        {doc.analyses[0].issueCount} point{doc.analyses[0].issueCount > 1 ? "s" : ""}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      {formatDate(doc.createdAt)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
