import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ArrowRight, Eye, Lightbulb, Shield, BookOpen } from "lucide-react";

export default async function LandingPage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-lg">Relecto</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/sign-in"
              className="text-slate-600 hover:text-slate-900 text-sm font-medium"
            >
              Connexion
            </Link>
            <Link
              href="/sign-up"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Commencer gratuitement
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Shield className="w-4 h-4" />
          Conçu pour les correctrices professionnelles
        </div>
        <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
          Votre deuxième paire d&apos;yeux.
          <br />
          <span className="text-blue-600">Jamais votre remplaçant.</span>
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          Relecto analyse vos textes, détecte les problèmes, explique les règles
          et propose des options. La décision reste toujours la vôtre.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Analyser un texte <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/sign-in"
            className="text-slate-600 hover:text-slate-900 font-medium"
          >
            Déjà un compte ?
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Eye,
              title: "Détection intelligente",
              desc: "Orthographe, grammaire, typographie, style et cohérence — signalés avec précision.",
            },
            {
              icon: Lightbulb,
              title: "Explications pédagogiques",
              desc: "Chaque problème est accompagné de la règle linguistique et de son contexte.",
            },
            {
              icon: ArrowRight,
              title: "Suggestions, pas corrections",
              desc: "Plusieurs options pour chaque point. Vous choisissez, refusez ou adaptez.",
            },
            {
              icon: BookOpen,
              title: "Historique des décisions",
              desc: "Chaque analyse est sauvegardée. Utile pour les clients et la formation.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-6 rounded-xl border border-slate-100 bg-slate-50">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 mx-6 mb-16 rounded-2xl px-8 py-16 text-center max-w-5xl lg:mx-auto">
        <h2 className="text-3xl font-bold text-white mb-4">
          L&apos;outil qui augmente les correctrices, sans les remplacer.
        </h2>
        <p className="text-blue-100 mb-8 text-lg">
          Rejoignez les professionnelles qui utilisent Relecto pour travailler mieux et plus vite.
        </p>
        <Link
          href="/sign-up"
          className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
        >
          Essayer gratuitement <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
