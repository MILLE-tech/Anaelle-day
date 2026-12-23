import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sameWord } from "@/lib/vault";
import { bonusUnlocked, parseSimulate } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** Ouvre la case bonus : refusé côté serveur tant que l'heure n'est pas atteinte. */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const url = new URL(req.url);
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || !cal.bonusEnabled) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const token = req.headers.get("x-edit-token") ?? url.searchParams.get("token");
  const isOwner = !!token && token === cal.editToken;
  const preview = isOwner && url.searchParams.get("preview") === "1";
  if (cal.status !== "PUBLISHED" && !isOwner) return NextResponse.json({ error: "Non publié" }, { status: 404 });
  const simulate = parseSimulate(url.searchParams.get("simulate"));
  const opts = { isOwner, preview, simulate, canSimulate: isOwner };
  if (!bonusUnlocked(cal, opts)) {
    return NextResponse.json({ error: "Patience ! Pas encore l'heure…", locked: true }, { status: 403 });
  }
  if (cal.bonusNeedsWord && !preview) {
    const body = await req.json().catch(() => ({}));
    if (!sameWord(typeof body.word === "string" ? body.word : "", cal.vaultWord)) {
      return NextResponse.json({ error: "Ce n'est pas le bon mot… cherche encore 🔑", needsWord: true }, { status: 403 });
    }
  }
  const simulated = simulate !== null && isOwner;
  if (!preview && !simulated && !cal.bonusOpened) {
    await prisma.calendar.update({ where: { id: cal.id }, data: { bonusOpened: true } });
  }
  return NextResponse.json({ title: cal.bonusTitle, message: cal.bonusMessage });
}
