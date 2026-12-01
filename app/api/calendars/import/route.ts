import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { makeSlug, makeToken, randomCode } from "@/lib/slug";
import { clientIp, rateLimit } from "@/lib/rate";
import { UPLOAD_DIR } from "@/lib/paths";
import { AUDIO_TYPES, IMAGE_TYPES } from "@/lib/media";
import { BOX_TYPES } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Import d'un export (voir scripts/migrate.mjs) : crée un NOUVEAU calendrier avec un nouveau lien d'édition. */
export async function POST(req: Request) {
  if (!rateLimit(`import:${clientIp(req)}`, 6, 3600_000)) {
    return NextResponse.json({ error: "Trop d'imports, réessaie plus tard." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  if (!body || body.version !== 1 || !body.calendar || !Array.isArray(body.days) || body.days.length !== 24) {
    return NextResponse.json({ error: "Export invalide" }, { status: 400 });
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

  const daysData = [];
  for (const d of body.days) {
    const n = Number(d.dayNumber);
    if (!Number.isInteger(n) || n < 1 || n > 24) return NextResponse.json({ error: "Jour invalide" }, { status: 400 });
    let mediaUrl: string | null = null;
    if (d.media && typeof d.media.data === "string") {
      const mime = String(d.media.mime).toLowerCase();
      const ext = IMAGE_TYPES[mime] ?? AUDIO_TYPES[mime];
      if (!ext) return NextResponse.json({ error: "Format de média non supporté" }, { status: 415 });
      const buf = Buffer.from(d.media.data, "base64");
      if (buf.length > 10 * 1024 * 1024) return NextResponse.json({ error: "Média trop lourd" }, { status: 413 });
      const name = `${Date.now().toString(36)}-${randomCode(8)}.${ext}`;
      await writeFile(path.join(UPLOAD_DIR, name), buf);
      mediaUrl = `/uploads/${name}`;
    }
    daysData.push({
      dayNumber: n,
      type: (BOX_TYPES as string[]).includes(d.type) ? d.type : "NOTE",
      title: s(d.title, 120),
      message: s(d.message, 1500),
      musicLink: d.musicLink ? s(d.musicLink, 300) : null,
      mediaUrl,
    });
  }

  const c = body.calendar;
  const published = c.status === "PUBLISHED";
  const cal = await prisma.calendar.create({
    data: {
      slug: makeSlug(s(c.recipientName, 40) || "calendrier", new Date().getFullYear()),
      editToken: makeToken(),
      recipientName: s(c.recipientName, 40),
      senderName: s(c.senderName, 40),
      timezone: s(c.timezone, 60) || "Europe/Paris",
      plan: published ? "PREMIUM" : "FREE_DRAFT",
      status: published ? "PUBLISHED" : "DRAFT",
      publishedAt: published ? new Date() : null,
      days: { create: daysData },
    },
  });
  return NextResponse.json({ slug: cal.slug, editToken: cal.editToken }, { status: 201 });
}
