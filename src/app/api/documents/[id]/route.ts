import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: user.id },
      include: {
        analyses: {
          orderBy: { createdAt: "desc" },
          include: { issues: true },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
    }

    return NextResponse.json({ document });
  } catch (error) {
    console.error("[DOCUMENT GET]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
