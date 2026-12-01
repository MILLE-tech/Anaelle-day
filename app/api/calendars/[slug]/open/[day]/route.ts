import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseSimulate, effectiveDay } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** Ouvre une case : refuse si le jour n'est pas encore atteint (côté serveur). */
export async function POST(req: Request, { params }: { params: { slug: string; day: string } }) {
  const url = new URL(req.url);
  const dayNumber = Number(params.day);
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) {
    return NextResponse.json({ error: "Jour invalide" }, { status: 400 });
  }
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, include: { days: true } });
  if (!cal) return NextResponse.json({ error: "Calendrier introuvable" }, { status: 404 });

  const token = req.headers.get("x-edit-token") ?? url.searchParams.get("token");
  const isOwner = !!token && token === cal.editToken;
  const preview = isOwner && url.searchParams.get("preview") === "1";
  if (cal.status !== "PUBLISHED" && !isOwner) {
    return NextResponse.json({ error: "Non publié" }, { status: 404 });
  }

  const { day: currentDay, simulated } = effectiveDay(cal, {
    isOwner,
    preview,
    simulate: parseSimulate(url.searchParams.get("simulate")),
  });
  if (dayNumber > currentDay) {
    return NextResponse.json({ error: "Patience ! Cette case n'est pas encore ouverte.", locked: true }, { status: 403 });
  }

  let box = cal.days.find((d) => d.dayNumber === dayNumber)!;
  // On ne persiste pas l'ouverture en preview ni en simulation.
  if (!preview && !simulated && !box.isOpened) {
    box = await prisma.dayBox.update({
      where: { id: box.id },
      data: { isOpened: true, openedAt: new Date() },
    });
  }
  const hideMusic = cal.plan !== "PREMIUM";
  return NextResponse.json({
    dayNumber: box.dayNumber,
    type: box.type,
    title: box.title,
    message: box.message,
    mediaUrl: box.mediaUrl,
    musicLink: hideMusic ? null : box.musicLink,
    isOpened: box.isOpened,
    locked: false,
  });
}
