import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/paths";
import { EXT_TO_MIME } from "@/lib/media";

export const dynamic = "force-dynamic";

/** Export complet (photos/vocaux inclus en base64) pour migrer vers un autre serveur. Réservé au créateur. */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, include: { days: true } });
  if (!cal || cal.editToken !== tokenFrom(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const readMedia = async (url: string | null) => {
    if (!url?.startsWith("/uploads/")) return null;
    const name = path.basename(url);
    const mime = EXT_TO_MIME[name.split(".").pop()!.toLowerCase()];
    try {
      return mime ? { mime, data: (await readFile(path.join(UPLOAD_DIR, name))).toString("base64") } : null;
    } catch {
      return null; // fichier manquant : on ignore
    }
  };

  const days = await Promise.all(
    [...cal.days]
      .sort((a, b) => a.dayNumber - b.dayNumber)
      .map(async (d) => ({
        dayNumber: d.dayNumber,
        type: d.type,
        title: d.title,
        message: d.message,
        musicLink: d.musicLink,
        isOpened: d.isOpened,
        hint: d.hint,
        media: await readMedia(d.mediaUrl),
        second: d.type2
          ? { type: d.type2, title: d.title2, message: d.message2, musicLink: d.musicLink2, media: await readMedia(d.mediaUrl2) }
          : null,
      }))
  );
  return NextResponse.json({
    version: 1,
    calendar: {
      recipientName: cal.recipientName,
      senderName: cal.senderName,
      timezone: cal.timezone,
      status: cal.status,
      defaultDesign: cal.defaultDesign,
      bonusEnabled: cal.bonusEnabled,
      bonusAt: cal.bonusAt ? cal.bonusAt.toISOString() : null,
      bonusTitle: cal.bonusTitle,
      bonusMessage: cal.bonusMessage,
    },
    days,
  });
}
