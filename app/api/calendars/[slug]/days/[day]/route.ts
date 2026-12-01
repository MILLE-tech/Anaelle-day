import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { BOX_TYPES } from "@/lib/types";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);

function safeMedia(v: unknown): string | null | undefined {
  if (v === null || v === "") return null;
  if (typeof v !== "string") return undefined;
  return /^\/uploads\/[A-Za-z0-9._-]+$/.test(v) ? v : undefined;
}

function safeLink(v: unknown): string | null | undefined {
  if (v === null || v === "") return null;
  if (typeof v !== "string") return undefined;
  return v.slice(0, 300);
}

/** PUT : met à jour une case (auth : header x-edit-token). */
export async function PUT(req: Request, { params }: { params: { slug: string; day: string } }) {
  const dayNumber = Number(params.day);
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) {
    return NextResponse.json({ error: "Jour invalide" }, { status: 400 });
  }
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const existing = await prisma.dayBox.findUnique({ where: { calendarId_dayNumber: { calendarId: cal.id, dayNumber } } });
  if (existing?.isOpened) {
    return NextResponse.json({ error: "Cette case a déjà été ouverte : elle ne peut plus être modifiée." }, { status: 409 });
  }
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.type === "string" && (BOX_TYPES as string[]).includes(body.type)) data.type = body.type;
  const title = clean(body.title, 120);
  const message = clean(body.message, 1500);
  if (title !== undefined) data.title = title;
  if (message !== undefined) data.message = message;
  const media = safeMedia(body.mediaUrl);
  if (media !== undefined) data.mediaUrl = media;
  const link = safeLink(body.musicLink);
  if (link !== undefined) data.musicLink = link;

  const box = await prisma.dayBox.update({
    where: { calendarId_dayNumber: { calendarId: cal.id, dayNumber } },
    data,
  });
  return NextResponse.json({
    dayNumber: box.dayNumber,
    type: box.type,
    title: box.title,
    message: box.message,
    mediaUrl: box.mediaUrl,
    musicLink: box.musicLink,
    isOpened: box.isOpened,
    locked: false,
  });
}
