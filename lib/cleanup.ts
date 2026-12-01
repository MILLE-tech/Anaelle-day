import { unlink } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "./paths";
import { prisma } from "./db";

let last = 0;
const DRAFT_TTL_DAYS = 45;

/** Supprime les brouillons abandonnés (jamais publiés, > 45 jours) et leurs fichiers. Au plus 1×/heure. */
export async function cleanupAbandonedDrafts() {
  if (Date.now() - last < 3600_000) return;
  last = Date.now();
  try {
    const cutoff = new Date(Date.now() - DRAFT_TTL_DAYS * 86400_000);
    const old = await prisma.calendar.findMany({
      where: { status: "DRAFT", createdAt: { lt: cutoff } },
      include: { days: { select: { mediaUrl: true, mediaUrl2: true } } },
      take: 200,
    });
    for (const cal of old) {
      for (const d of cal.days) {
        for (const u of [d.mediaUrl, d.mediaUrl2]) {
          if (u?.startsWith("/uploads/")) await unlink(path.join(UPLOAD_DIR, path.basename(u))).catch(() => undefined);
        }
      }
      await prisma.calendar.delete({ where: { id: cal.id } }).catch(() => undefined);
    }
  } catch (e) {
    console.error("cleanup", e);
  }
}
