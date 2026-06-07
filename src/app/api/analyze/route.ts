import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeText } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";

const analyzeSchema = z.object({
  text: z.string().min(10, "Le texte doit contenir au moins 10 caractères.").max(50000, "Le texte est trop long (max 50 000 caractères)."),
  documentTitle: z.string().optional(),
  saveToHistory: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = analyzeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { text, documentTitle, saveToHistory } = parsed.data;

    const analysis = await analyzeText(text);

    if (!saveToHistory) {
      return NextResponse.json({ analysis });
    }

    // Ensure user exists in DB
    let user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      const clerkUser = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
        headers: { Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}` },
      }).then((r) => r.json());

      user = await prisma.user.create({
        data: {
          clerkId: userId,
          email: clerkUser.email_addresses?.[0]?.email_address ?? "",
          name: `${clerkUser.first_name ?? ""} ${clerkUser.last_name ?? ""}`.trim() || null,
        },
      });
    }

    const title = documentTitle?.trim() || `Document du ${new Date().toLocaleDateString("fr-FR")}`;

    const document = await prisma.document.create({
      data: {
        title,
        content: text,
        userId: user.id,
      },
    });

    const savedAnalysis = await prisma.analysis.create({
      data: {
        documentId: document.id,
        globalFeedback: analysis.global_feedback,
        coherenceNotes: analysis.coherence_notes,
        issueCount: analysis.issues.length,
        issues: {
          create: analysis.issues.map((issue) => ({
            type: issue.type.replace("é", "e") as "coherence" | "orthographe" | "grammaire" | "typographie" | "style",
            location: issue.location,
            problem: issue.problem,
            explanation: issue.explanation,
            suggestions: issue.suggestions,
          })),
        },
      },
    });

    return NextResponse.json({
      analysis,
      documentId: document.id,
      analysisId: savedAnalysis.id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[ANALYZE]", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
