import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { openVault } from "@/lib/vaultAuth";
import { vaultView } from "@/lib/vault";
import { isCorrect } from "@/lib/treasure";

export const dynamic = "force-dynamic";

/** Réponse à un exercice (la lettre n'est révélée que si c'est juste). */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const body = await req.json().catch(() => ({}));
  const r = await openVault(req, params.slug, body.password);
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const exo = r.cal.vaultExos.find((e) => e.id === body.id);
  if (!exo) return NextResponse.json({ error: "Exercice introuvable" }, { status: 404 });
  const solved = new Set(r.cal.vaultSolved.split(",").filter(Boolean));
  const correct = !solved.has(exo.id) && isCorrect({ answers: exo.answers } as never, typeof body.answer === "string" ? body.answer.slice(0, 200) : "");
  let cal = r.cal;
  if (correct) {
    solved.add(exo.id);
    cal = { ...(await prisma.calendar.update({ where: { id: cal.id }, data: { vaultSolved: [...solved].join(",") }, include: { vaultExos: true } })) };
  }
  return NextResponse.json({ correct, ...vaultView(cal) });
}
