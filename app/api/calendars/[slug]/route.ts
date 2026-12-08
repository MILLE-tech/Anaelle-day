import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { parseSimulate, serializeCalendar } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/**
 * GET /api/calendars/[slug]
 *  - ?token=…&edit=1     → vue éditeur (contenu complet, propriétaire)
 *  - ?token=…&preview=1  → prévisualisation propriétaire (tout visible sauf si simulate)
 *  - ?simulate=N         → outil de test réservé au créateur (token valide) : simule le N décembre
 *  - sinon vue destinataire : le contenu des cases futures est SUPPRIMÉ côté serveur.
 */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const url = new URL(req.url);
  const token = tokenFrom(req);
  const cal = await prisma.calendar.findUnique({
    where: { slug: params.slug },
    include: { days: true },
  });
  if (!cal) return NextResponse.json({ error: "Calendrier introuvable" }, { status: 404 });

  const isOwner = !!token && token === cal.editToken;
  const preview = isOwner && url.searchParams.get("preview") === "1";
  const asEditor = isOwner && url.searchParams.get("edit") === "1";

  // Un brouillon n'est visible que par son créateur.
  if (cal.status !== "PUBLISHED" && !isOwner) {
    return NextResponse.json({ error: "Ce calendrier n'est pas encore publié" }, { status: 404 });
  }

  const dto = serializeCalendar(cal, {
    isOwner: asEditor || preview,
    preview,
    simulate: parseSimulate(url.searchParams.get("simulate")),
    canSimulate: isOwner,
  });
  return NextResponse.json(dto, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.recipientName === "string") data.recipientName = body.recipientName.trim().slice(0, 40);
  if (typeof body.senderName === "string") data.senderName = body.senderName.trim().slice(0, 40);
  if (typeof body.timezone === "string") {
    try {
      new Intl.DateTimeFormat("fr-FR", { timeZone: body.timezone });
      data.timezone = body.timezone;
    } catch {
      return NextResponse.json({ error: "Fuseau horaire invalide" }, { status: 400 });
    }
  }
  if (typeof body.defaultDesign === "string" && ["classic", "noel", "scrap"].includes(body.defaultDesign)) data.defaultDesign = body.defaultDesign;
  if (typeof body.bonusEnabled === "boolean") data.bonusEnabled = body.bonusEnabled;
  if (typeof body.bonusTitle === "string") data.bonusTitle = body.bonusTitle.slice(0, 120);
  if (typeof body.bonusMessage === "string") data.bonusMessage = body.bonusMessage.slice(0, 1500);
  if (body.bonusAt === null) data.bonusAt = null;
  else if (typeof body.bonusAt === "string") {
    const dt = new Date(body.bonusAt);
    if (!Number.isNaN(dt.getTime())) data.bonusAt = dt;
  }
  // Modifier le contenu de la case bonus la « rallume ».
  if ("bonusTitle" in data || "bonusMessage" in data) data.bonusOpened = false;
  await prisma.calendar.update({ where: { id: cal.id }, data });
  return NextResponse.json({ ok: true });
}
