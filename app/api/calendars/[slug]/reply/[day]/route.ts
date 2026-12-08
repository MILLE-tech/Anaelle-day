import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { effectiveDay, parseSimulate } from "@/lib/serialize";
import { clientIp, rateLimit } from "@/lib/rate";

export const dynamic = "force-dynamic";

/** Le destinataire laisse une petite réponse (emoji / texte) sur une case ouverte. */
export async function POST(req: Request, { params }: { params: { slug: string; day: string } }) {
  const url = new URL(req.url);
  const dayNumber = Number(params.day);
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) {
    return NextResponse.json({ error: "Jour invalide" }, { status: 400 });
  }
  if (!rateLimit(`reply:${clientIp(req)}`, 60, 3600_000)) {
    return NextResponse.json({ error: "Trop de réponses, réessaie plus tard." }, { status: 429 });
  }
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, include: { days: true } });
  if (!cal) return NextResponse.json({ error: "Calendrier introuvable" }, { status: 404 });
  const token = req.headers.get("x-edit-token") ?? url.searchParams.get("token");
  const isOwner = !!token && token === cal.editToken;
  if (cal.status !== "PUBLISHED" && !isOwner) return NextResponse.json({ error: "Non publié" }, { status: 404 });
  const preview = isOwner && url.searchParams.get("preview") === "1";
  if (preview) return NextResponse.json({ ok: true, reply: "" }); // rien n'est enregistré en prévisualisation
  const { day: currentDay, simulated } = effectiveDay(cal, {
    isOwner,
    preview,
    simulate: parseSimulate(url.searchParams.get("simulate")),
    canSimulate: isOwner,
  });
  if (dayNumber > currentDay) return NextResponse.json({ error: "Cette case n'est pas encore ouverte." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const reply = typeof body.reply === "string" ? body.reply.trim().slice(0, 500) : "";
  if (simulated) return NextResponse.json({ ok: true, reply }); // simulation : non enregistré
  await prisma.dayBox.update({
    where: { calendarId_dayNumber: { calendarId: cal.id, dayNumber } },
    data: { reply, repliedAt: reply ? new Date() : null },
  });
  return NextResponse.json({ ok: true, reply });
}
