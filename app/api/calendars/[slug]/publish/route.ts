import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Paiement simulé : valide la formule et publie instantanément. */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const plan = body.plan === "PREMIUM" ? "PREMIUM" : body.plan === "ESSENTIAL" ? "ESSENTIAL" : null;
  if (!plan) return NextResponse.json({ error: "Formule invalide" }, { status: 400 });

  // On ne peut pas rétrograder une formule Premium déjà achetée.
  const finalPlan = cal.plan === "PREMIUM" ? "PREMIUM" : plan;
  const updated = await prisma.calendar.update({
    where: { id: cal.id },
    data: {
      plan: finalPlan,
      status: "PUBLISHED",
      publishedAt: cal.publishedAt ?? new Date(),
    },
  });
  return NextResponse.json({ ok: true, plan: updated.plan, status: updated.status });
}
