/** Jour effectif de décembre dans un fuseau horaire.
 *  0 = avant décembre (tout verrouillé), 1..24 = jours débloqués (max 24). */
export function currentAdventDay(timezone: string, createdAt: Date, now: Date = new Date()): number {
  let parts: Record<string, string> = {};
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  } catch {
    return currentAdventDay("Europe/Paris", createdAt, now);
  }
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  if (month === 12) return Math.min(day, 24);
  // Après Noël (janvier+) d'une année postérieure à la création : tout est débloqué
  if (year > createdAt.getUTCFullYear()) return 24;
  return 0;
}

export function simulationAllowed(): boolean {
  return process.env.ALLOW_DATE_SIMULATION !== "false";
}
