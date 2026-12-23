import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { letters } from "@/lib/vault";

export const dynamic = "force-dynamic";

/** GET (créateur) : configuration complète du portail. */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, include: { vaultExos: true } });
  if (!cal || cal.editToken !== tokenFrom(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json({
    enabled: cal.vaultEnabled,
    password: cal.vaultPassword,
    word: cal.vaultWord,
    bonusNeedsWord: cal.bonusNeedsWord,
    solved: cal.vaultSolved.split(",").filter(Boolean).length,
    exos: [...cal.vaultExos].sort((a, b) => a.position - b.position).map((e) => ({ prompt: e.prompt, answers: e.answers, hint: e.hint, kind: e.kind, data: e.data })),
    letters: letters(cal.vaultWord),
  });
}

const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** PUT (créateur) : enregistre la configuration (remet la progression à zéro si les exercices changent). */
export async function PUT(req: Request, { params }: { params: { slug: string } }) {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug } });
  if (!cal || cal.editToken !== tokenFrom(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.enabled === "boolean") data.vaultEnabled = body.enabled;
  if (typeof body.password === "string") data.vaultPassword = s(body.password, 60).trim();
  if (typeof body.word === "string") data.vaultWord = s(body.word, 40).trim();
  if (typeof body.bonusNeedsWord === "boolean") data.bonusNeedsWord = body.bonusNeedsWord;
  if (Array.isArray(body.exos)) {
    const exos = body.exos.slice(0, 40).map((x: Record<string, unknown>, i: number) => ({
      position: i + 1, prompt: s(x.prompt, 1200), answers: s(x.answers, 300), hint: s(x.hint, 300), kind: ["TEXT", "CROSSWORD", "ARROWS", "WORDSEARCH"].includes(x.kind as string) ? (x.kind as string) : "TEXT", data: s(x.data, 20000), calendarId: cal.id,
    }));
    await prisma.$transaction([
      prisma.vaultExo.deleteMany({ where: { calendarId: cal.id } }),
      prisma.vaultExo.createMany({ data: exos }),
    ]);
    data.vaultSolved = "";
    data.vaultFinalOk = false;
  }
  if (body.reset === true) {
    data.vaultSolved = "";
    data.vaultFinalOk = false;
  }
  await prisma.calendar.update({ where: { id: cal.id }, data });
  return NextResponse.json({ ok: true });
}
