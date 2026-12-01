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

  const days = await Promise.all(
    [...cal.days]
      .sort((a, b) => a.dayNumber - b.dayNumber)
      .map(async (d) => {
        let media: { mime: string; data: string } | null = null;
        if (d.mediaUrl?.startsWith("/uploads/")) {
          const name = path.basename(d.mediaUrl);
          const mime = EXT_TO_MIME[name.split(".").pop()!.toLowerCase()];
          try {
            if (mime) media = { mime, data: (await readFile(path.join(UPLOAD_DIR, name))).toString("base64") };
          } catch {
            /* fichier manquant : on ignore */
          }
        }
        return { dayNumber: d.dayNumber, type: d.type, title: d.title, message: d.message, musicLink: d.musicLink, isOpened: d.isOpened, media };
      })
  );
  return NextResponse.json({
    version: 1,
    calendar: { recipientName: cal.recipientName, senderName: cal.senderName, timezone: cal.timezone, status: cal.status },
    days,
  });
}
