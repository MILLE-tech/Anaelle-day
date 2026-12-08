import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { BOX_TYPES } from "@/lib/types";
import { boxDTO } from "@/lib/box";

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
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  // Case déjà ouverte puis modifiée : elle se « rallume » pour que le destinataire la rouvre.
  const contentChanged = ["type", "title", "message", "mediaUrl", "musicLink", "second"].some((k) => k in body);
  if (existing?.isOpened && contentChanged) {
    data.isOpened = false;
    data.openedAt = null;
  }
  if (typeof body.type === "string" && (BOX_TYPES as string[]).includes(body.type)) data.type = body.type;
  const title = clean(body.title, 120);
  const message = clean(body.message, 1500);
  if (title !== undefined) data.title = title;
  if (message !== undefined) data.message = message;
  const hint = clean(body.hint, 60);
  if (hint !== undefined) data.hint = hint.trim();
  const media = safeMedia(body.mediaUrl);
  if (media !== undefined) data.mediaUrl = media;
  const link = safeLink(body.musicLink);
  if (link !== undefined) data.musicLink = link;

  // Deuxième contenu : objet => mis à jour ; null => supprimé
  if (body.second === null) {
    Object.assign(data, { type2: null, title2: "", message2: "", mediaUrl2: null, musicLink2: null });
  } else if (body.second && typeof body.second === "object") {
    const sd = body.second as Record<string, unknown>;
    if (typeof sd.type === "string" && (BOX_TYPES as string[]).includes(sd.type)) {
      data.type2 = sd.type;
      data.title2 = clean(sd.title, 120) ?? "";
      data.message2 = clean(sd.message, 1500) ?? "";
      const m2 = safeMedia(sd.mediaUrl);
      data.mediaUrl2 = m2 === undefined ? null : m2;
      const l2 = safeLink(sd.musicLink);
      data.musicLink2 = l2 === undefined ? null : l2;
    }
  }

  const box = await prisma.dayBox.update({
    where: { calendarId_dayNumber: { calendarId: cal.id, dayNumber } },
    data,
  });
  return NextResponse.json(boxDTO(box, false));
}
