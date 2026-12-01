import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { randomCode } from "@/lib/slug";
import { rateLimit } from "@/lib/rate";

export const dynamic = "force-dynamic";

const IMAGE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const AUDIO: Record<string, string> = {
  "audio/webm": "webm",
  "video/webm": "webm",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
};

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });

  const slug = String(form.get("slug") ?? "");
  const token = req.headers.get("x-edit-token") ?? String(form.get("token") ?? "");
  const cal = await prisma.calendar.findUnique({ where: { slug } });
  if (!cal || !token || cal.editToken !== token) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  if (!rateLimit(`upload:${cal.id}`, 60, 24 * 3600_000)) {
    return NextResponse.json({ error: "Limite d'envois atteinte pour aujourd'hui." }, { status: 429 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });

  const mime = file.type.split(";")[0].trim().toLowerCase();
  const ext = IMAGE[mime] ?? AUDIO[mime];
  if (!ext) return NextResponse.json({ error: "Format non supporté" }, { status: 415 });
  const isImage = !!IMAGE[mime];
  const max = isImage ? 8 * 1024 * 1024 : 6 * 1024 * 1024;
  if (file.size > max) {
    return NextResponse.json({ error: `Fichier trop lourd (max ${max / 1024 / 1024} Mo)` }, { status: 413 });
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomCode(8)}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${name}`, kind: isImage ? "image" : "audio" }, { status: 201 });
}
