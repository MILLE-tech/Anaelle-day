import { stat, open } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  webm: "audio/webm",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  wav: "audio/wav",
};

/** Sert les fichiers envoyés à chaud (Next ne sert pas les ajouts à `public/` après démarrage en prod). Gère Range pour l'audio. */
export async function GET(req: Request, { params }: { params: { path: string[] } }) {
  const name = params.path.join("/");
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return new Response("Not found", { status: 404 });
  const file = path.join(process.cwd(), "public", "uploads", name);
  let size = 0;
  try {
    const s = await stat(file);
    if (!s.isFile()) throw new Error();
    size = s.size;
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const ext = name.split(".").pop()!.toLowerCase();
  const type = TYPES[ext] ?? "application/octet-stream";
  const range = req.headers.get("range");
  const fh = await open(file, "r");
  try {
    let start = 0;
    let end = size - 1;
    let status = 200;
    const headers: Record<string, string> = {
      "Content-Type": type,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    };
    const m = range?.match(/bytes=(\d*)-(\d*)/);
    if (m) {
      if (m[1] !== "") start = Number(m[1]);
      if (m[2] !== "") end = Math.min(Number(m[2]), size - 1);
      if (m[1] === "" && m[2] !== "") {
        start = Math.max(0, size - Number(m[2]));
        end = size - 1;
      }
      if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    }
    const len = end - start + 1;
    const buf = Buffer.alloc(len);
    await fh.read(buf, 0, len, start);
    headers["Content-Length"] = String(len);
    return new Response(buf, { status, headers });
  } finally {
    await fh.close();
  }
}
