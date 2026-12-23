import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { openVault } from "@/lib/vaultAuth";
import { sameWord, vaultView } from "@/lib/vault";

export const dynamic = "force-dynamic";

/** Vérifie le mot reconstitué. */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const body = await req.json().catch(() => ({}));
  const r = await openVault(req, params.slug, body.password);
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const solvedCount = r.cal.vaultSolved.split(",").filter(Boolean).length;
  if (solvedCount < r.cal.vaultExos.length) {
    return NextResponse.json({ correct: false, message: "Résous d'abord tous les exercices.", ...vaultView(r.cal) });
  }
  const correct = typeof body.word === "string" && sameWord(body.word, r.cal.vaultWord);
  let cal = r.cal;
  if (correct && !cal.vaultFinalOk) cal = await prisma.calendar.update({ where: { id: cal.id }, data: { vaultFinalOk: true }, include: { vaultExos: true } });
  return NextResponse.json({ correct, ...vaultView(cal) });
}
