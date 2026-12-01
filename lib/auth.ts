import { prisma } from "./db";

/** Retourne le calendrier si le token d'édition est valide, sinon null. */
export async function getEditableCalendar(slug: string, token: string | null | undefined) {
  if (!token) return null;
  const cal = await prisma.calendar.findUnique({ where: { slug } });
  if (!cal || cal.editToken !== token) return null;
  return cal;
}

export function tokenFrom(req: Request): string | null {
  const url = new URL(req.url);
  return req.headers.get("x-edit-token") ?? url.searchParams.get("token");
}
