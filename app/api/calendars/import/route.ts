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

  const saveMedia = async (m: { mime?: unknown; data?: unknown } | null | undefined): Promise<string | null> => {
    if (!m || typeof m.data !== "string") return null;
    const mime = String(m.mime).toLowerCase();
    const ext = IMAGE_TYPES[mime] ?? AUDIO_TYPES[mime];
    if (!ext) throw new Error("415");
    const buf = Buffer.from(m.data, "base64");
    if (buf.length > 10 * 1024 * 1024) throw new Error("413");
    const name = `${Date.now().toString(36)}-${randomCode(8)}.${ext}`;
    await writeFile(path.join(UPLOAD_DIR, name), buf);
    return `/uploads/${name}`;
  };
  const okType = (t: unknown) => ((BOX_TYPES as string[]).includes(t as string) ? (t as string) : "NOTE");

  const daysData = [];
  try {
    for (const d of body.days) {
      const n = Number(d.dayNumber);
      if (!Number.isInteger(n) || n < 1 || n > 24) return NextResponse.json({ error: "Jour invalide" }, { status: 400 });
      const mediaUrl = await saveMedia(d.media);
      const sec = d.second && typeof d.second === "object" ? d.second : null;
      daysData.push({
        dayNumber: n,
        type: okType(d.type),
        title: s(d.title, 120),
        message: s(d.message, 1500),
        musicLink: d.musicLink ? s(d.musicLink, 300) : null,
        mediaUrl,
        hint: s(d.hint, 60),
        type2: sec ? okType(sec.type) : null,
        title2: sec ? s(sec.title, 120) : "",
        message2: sec ? s(sec.message, 1500) : "",
        musicLink2: sec && sec.musicLink ? s(sec.musicLink, 300) : null,
        mediaUrl2: sec ? await saveMedia(sec.media) : null,
      });
    }
  } catch (e) {
    const code = (e as Error).message;
    return NextResponse.json({ error: code === "413" ? "Média trop lourd" : "Format de média non supporté" }, { status: code === "413" ? 413 : 415 });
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
      defaultDesign: ["classic", "noel", "scrap"].includes(c.defaultDesign) ? c.defaultDesign : "classic",
      bonusEnabled: c.bonusEnabled === true,
      bonusAt: typeof c.bonusAt === "string" && !Number.isNaN(new Date(c.bonusAt).getTime()) ? new Date(c.bonusAt) : null,
      bonusTitle: s(c.bonusTitle, 120),
      bonusMessage: s(c.bonusMessage, 1500),
      days: { create: daysData },
    },
  });
  return NextResponse.json({ slug: cal.slug, editToken: cal.editToken }, { status: 201 });
}
