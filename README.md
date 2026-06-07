# Relecto — Assistant de correction professionnel

> L'outil qui augmente les correctrices, sans les remplacer.

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS** + shadcn/ui
- **Clerk** (authentification)
- **Prisma 7** + **Supabase** (PostgreSQL)
- **Google Gemini 1.5 Flash** (IA — gratuit sans carte)

---

## Installation

### 1. Créer le projet Next.js

```bash
npx create-next-app@latest relecto --typescript --tailwind --app --src-dir --import-alias "@/*"
cd relecto
```

### 2. Copier les fichiers

Copiez tous les fichiers de ce dossier dans votre projet (remplacez les fichiers existants).

### 3. Installer les dépendances

```bash
npm install
```

### 4. Configurer les variables d'environnement

```bash
copy .env.local.example .env.local
```

Remplissez `.env.local` avec :

**Clerk** — https://clerk.com
- Créer une application → API Keys → copier `Publishable key` et `Secret key`

**Supabase** — https://supabase.com
- Créer un projet → Settings → Database → Connection string (URI, port 6543)
- Copier l'URL et remplacer `[YOUR-PASSWORD]` par votre mot de passe

**Google Gemini (gratuit, sans carte)** — https://aistudio.google.com
- Se connecter avec un compte Google → Get API key → Create API key

### 5. Pousser le schéma Prisma

```bash
npm run db:generate
npm run db:push
```

### 6. Lancer en dev

```bash
npm run dev
```

Ouvrir http://localhost:3000

---

## Variables d'environnement

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase (PostgreSQL)
DATABASE_URL=postgresql://postgres:MOTDEPASSE@db.XXXXX.supabase.co:6543/postgres?pgbouncer=true

# Google Gemini (gratuit sans carte — https://aistudio.google.com)
GEMINI_API_KEY=AIzaSy...
```

---

## Structure du projet

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout (Clerk)
│   ├── sign-in/ sign-up/           # Auth Clerk
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Layout avec sidebar
│   │   ├── dashboard/page.tsx      # Tableau de bord
│   │   ├── analyze/page.tsx        # Page d'analyse
│   │   └── history/[id]/page.tsx   # Historique + détail
│   └── api/
│       ├── analyze/route.ts        # API principale IA
│       └── documents/[id]/route.ts # GET/DELETE documents
├── components/
│   ├── ui/                         # shadcn/ui (button, card, badge...)
│   ├── layout/Sidebar.tsx
│   ├── analysis/                   # Formulaire + résultats + IssueCard
│   └── history/                    # Liste + détail document
├── lib/
│   ├── prisma.ts                   # Client Prisma singleton
│   ├── anthropic.ts                # Appel Gemini + prompt système
│   └── utils.ts
├── types/analysis.ts               # Types TypeScript partagés
└── middleware.ts                   # Protection des routes Clerk
```

---

## Déploiement Vercel

```bash
vercel
```

Ajouter les variables d'environnement dans Settings → Environment Variables.

---

## Règles produit

- L'IA ne réécrit **jamais** un texte entier
- Elle **signale + explique + propose**, elle n'impose pas
- La correctrice **valide, refuse ou adapte** chaque suggestion
- Aucune correction n'est appliquée automatiquement
