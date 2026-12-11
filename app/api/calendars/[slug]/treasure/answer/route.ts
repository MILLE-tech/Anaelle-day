import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate";
import { isCorrect, lockSeconds, treasureView } from "@/lib/treasure";

export const dynamic = "force-dynamic";

/** Propose une réponse à l'étape en cours. La réponse attendue n'est jamais renvoyée. */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  if (!rateLimit(`tans:${clientIp(req)}`, 120, 3600_000)) {
    return NextResponse.json({ error: "Trop d'essais, réessaie plus tard." }, { status: 429 });
  }
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, include: { treasureSteps: true } });
  if (!cal || !cal.treasureEnabled) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const token = req.headers.get("x-edit-token");
  if (cal.status !== "PUBLISHED" && token !== cal.editToken) return NextResponse.json({ error: "Non publié" }, { status: 404 });
  const steps = [...cal.treasureSteps].sort((a, b) => a.position - b.position);
  const step = steps[cal.treasureSolved];
  if (!step) return NextResponse.json({ error: "Chasse terminée" }, { status: 409 });
  const now = Date.now();
  if (cal.treasureLockUntil && cal.treasureLockUntil.getTime() > now) {
    return NextResponse.json({ error: "Reprends ton souffle…", ...treasureView(cal) }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const answer = typeof body.answer === "string" ? body.answer.slice(0, 200) : "";
  let updated;
  let correct = false;
  if (isCorrect(step, answer)) {
    correct = true;
    const solved = cal.treasureSolved + 1;
    updated = await prisma.calendar.update({
      where: { id: cal.id },
      data: {
        treasureSolved: solved,
        treasureWrong: 0,
        treasureLockUntil: null,
        treasureStepSince: new Date(),
        treasureFinishedAt: solved >= steps.length ? new Date() : null,
      },
      include: { treasureSteps: true },
    });
  } else {
    const wrong = cal.treasureWrong + 1;
    const lock = lockSeconds(wrong);
    updated = await prisma.calendar.update({
      where: { id: cal.id },
      data: { treasureWrong: wrong, treasureLockUntil: lock ? new Date(now + lock * 1000) : null },
      include: { treasureSteps: true },
    });
  }
  return NextResponse.json({ correct, ...treasureView(updated) });
}
