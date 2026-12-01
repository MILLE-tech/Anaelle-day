import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Publication gratuite : toutes les fonctionnalités sont incluses (plan PREMIUM = tout débloqué). */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const updated = await prisma.calendar.update({
    where: { id: cal.id },
    data: {
      plan: "PREMIUM",
      status: "PUBLISHED",
      publishedAt: cal.publishedAt ?? new Date(),
    },
  });
  return NextResponse.json({ ok: true, plan: updated.plan, status: updated.status });
}
