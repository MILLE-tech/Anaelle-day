import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { makeSlug, makeToken } from "@/lib/slug";
import { defaultDraftIdeas } from "@/lib/ideas";
import { clientIp, rateLimit } from "@/lib/rate";
import { cleanupAbandonedDrafts } from "@/lib/cleanup";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!rateLimit(`create:${clientIp(req)}`, 15, 3600_000)) {
    return NextResponse.json({ error: "Trop de créations, réessaie dans une heure." }, { status: 429 });
  }
  void cleanupAbandonedDrafts();
  let body: { recipientName?: string; senderName?: string; timezone?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* corps vide accepté */
  }
  const recipientName = (body.recipientName ?? "").toString().trim().slice(0, 40);
  const senderName = (body.senderName ?? "").toString().trim().slice(0, 40);
  const timezone = (body.timezone ?? "Europe/Paris").toString();

  const ideas = defaultDraftIdeas();
  const year = new Date().getFullYear();

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const cal = await prisma.calendar.create({
        data: {
          slug: makeSlug(recipientName || "calendrier", year),
          editToken: makeToken(),
          recipientName,
          senderName,
          timezone,
          days: {
            create: ideas.map((idea, i) => ({
              dayNumber: i + 1,
              type: idea.type,
              title: idea.title,
              message: idea.message,
            })),
          },
        },
      });
      return NextResponse.json({ slug: cal.slug, editToken: cal.editToken }, { status: 201 });
    } catch (e: unknown) {
      if ((e as { code?: string })?.code !== "P2002") {
        console.error(e);
        return NextResponse.json({ error: "Création impossible" }, { status: 500 });
      }
    }
  }
  return NextResponse.json({ error: "Création impossible" }, { status: 500 });
}
