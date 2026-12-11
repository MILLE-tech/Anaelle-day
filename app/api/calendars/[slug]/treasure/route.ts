import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { tokenFrom } from "@/lib/auth";
import { DEFAULT_STEPS, treasureView } from "@/lib/treasure";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  return prisma.calendar.findUnique({ where: { slug }, include: { treasureSteps: true } });
}

/** GET : état de la chasse (public si publié). ?edit=1&token= → étapes complètes avec réponses (créateur). */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const url = new URL(req.url);
  let cal = await load(params.slug);
  if (!cal) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const isOwner = !!tokenFrom(req) && tokenFrom(req) === cal.editToken;
  if (url.searchParams.get("edit") === "1") {
    if (!isOwner) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    return NextResponse.json({
      enabled: cal.treasureEnabled,
      intro: cal.treasureIntro,
      final: cal.treasureFinal,
      solved: cal.treasureSolved,
      hint1Min: cal.treasureHint1Min,
      hint2Min: cal.treasureHint2Min,
      steps: [...cal.treasureSteps].sort((a, b) => a.position - b.position).map((s) => ({
        place: s.place, prompt: s.prompt, answers: s.answers, hint1: s.hint1, hint2: s.hint2, givesKey: s.givesKey,
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  }
  if (cal.status !== "PUBLISHED" && !isOwner) return NextResponse.json({ error: "Non publié" }, { status: 404 });
  if (!cal.treasureEnabled) return NextResponse.json({ error: "Pas de chasse au trésor ici" }, { status: 404 });
  if (!cal.treasureStepSince) {
    await prisma.calendar.update({ where: { id: cal.id }, data: { treasureStepSince: new Date(), treasureStartedAt: cal.treasureStartedAt ?? new Date() } });
    cal = (await load(params.slug))!;
  }
  return NextResponse.json(treasureView(cal), { headers: { "Cache-Control": "no-store" } });
}

const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** PUT : configuration complète (créateur). Remplace les étapes et remet la progression à zéro si elles changent. */
export async function PUT(req: Request, { params }: { params: { slug: string } }) {
  const cal = await load(params.slug);
  if (!cal || cal.editToken !== tokenFrom(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.enabled === "boolean") data.treasureEnabled = body.enabled;
  if (typeof body.intro === "string") data.treasureIntro = s(body.intro, 600);
  for (const [k, f] of [["hint1Min", "treasureHint1Min"], ["hint2Min", "treasureHint2Min"]] as const) {
    const n = Number(body[k]);
    if (body[k] !== undefined && Number.isFinite(n)) data[f] = Math.max(0, Math.min(240, Math.round(n)));
  }
  if (typeof body.final === "string") data.treasureFinal = s(body.final, 1500);
  if (Array.isArray(body.steps)) {
    const steps = body.steps.slice(0, 20).map((x: Record<string, unknown>, i: number) => ({
      position: i + 1,
      place: s(x.place, 60),
      prompt: s(x.prompt, 600),
      answers: s(x.answers, 300),
      hint1: s(x.hint1, 300),
      hint2: s(x.hint2, 300),
      givesKey: x.givesKey === true,
    }));
    await prisma.$transaction([
      prisma.treasureStep.deleteMany({ where: { calendarId: cal.id } }),
      prisma.treasureStep.createMany({ data: steps.map((st: object) => ({ ...st, calendarId: cal.id })) }),
    ]);
  }
  // Première activation sans étapes : on pré-remplit avec les exemples.
  if (body.enabled === true && cal.treasureSteps.length === 0 && !Array.isArray(body.steps)) body.useDefaults = true;
  if (body.useDefaults === true && !cal.treasureIntro && typeof body.intro !== "string") {
    data.treasureIntro = "Pour ouvrir le coffre, tu dois retrouver 5 clés cachées sur la carte. Chaque lieu cache une énigme : résous-la pour avancer. Bonne chance… tu vas en avoir besoin 😏";
  }
  if (body.useDefaults === true) {
    await prisma.$transaction([
      prisma.treasureStep.deleteMany({ where: { calendarId: cal.id } }),
      prisma.treasureStep.createMany({ data: DEFAULT_STEPS.map((st, i) => ({ ...st, position: i + 1, calendarId: cal.id })) }),
    ]);
  }
  await prisma.calendar.update({ where: { id: cal.id }, data });
  return NextResponse.json({ ok: true });
}
