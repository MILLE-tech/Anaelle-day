import { prisma } from "./db";
import { clientIp, rateLimit } from "./rate";
import { norm } from "./treasure";

/** Charge le calendrier et vérifie le mot de passe d'entrée (limitation anti force brute). */
export async function openVault(req: Request, slug: string, password: unknown) {
  if (!rateLimit(`vault:${clientIp(req)}`, 60, 600_000)) return { error: "Trop d'essais, patiente un peu.", status: 429 as const };
  const cal = await prisma.calendar.findUnique({ where: { slug }, include: { vaultExos: true } });
  if (!cal || !cal.vaultEnabled) return { error: "Introuvable", status: 404 as const };
  const token = req.headers.get("x-edit-token");
  if (cal.status !== "PUBLISHED" && token !== cal.editToken) return { error: "Non publié", status: 404 as const };
  const ok = typeof password === "string" && !!norm(cal.vaultPassword) && norm(password).replace(/ /g, "") === norm(cal.vaultPassword).replace(/ /g, "");
  if (!ok) return { error: "Mot de passe incorrect.", status: 401 as const };
  return { cal };
}
