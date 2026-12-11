import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Remet la progression à zéro (créateur, pour tester). */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  await prisma.calendar.update({
    where: { id: cal.id },
    data: { treasureSolved: 0, treasureWrong: 0, treasureLockUntil: null, treasureStepSince: null, treasureStartedAt: null, treasureFinishedAt: null },
  });
  return NextResponse.json({ ok: true });
}
