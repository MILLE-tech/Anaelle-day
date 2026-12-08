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

function tzOffsetMs(at: Date, timezone: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(at)
      .map((x) => [x.type, x.value])
  );
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return asUtc - at.getTime();
}

/** Instant UTC correspondant à minuit (heure locale du fuseau) du jour y-m-d. */
function localMidnight(y: number, m: number, d: number, timezone: string): Date {
  const guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  let t = guess - tzOffsetMs(new Date(guess), timezone);
  t = guess - tzOffsetMs(new Date(t), timezone); // second passage : heure d'été
  return new Date(t);
}

/** Prochain déblocage (minuit local) et numéro de la case concernée, ou null si tout est débloqué. */
export function nextUnlock(timezone: string, createdAt: Date, now: Date = new Date()): { at: Date; day: number } | null {
  const current = currentAdventDay(timezone, createdAt, now);
  if (current >= 24) return null;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  const y = Number(parts.year);
  const m = Number(parts.month);
  const d = Number(parts.day);
  if (current === 0) return { at: localMidnight(y, 12, 1, timezone), day: 1 };
  // lendemain à minuit (Date.UTC gère le débordement de mois)
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return { at: localMidnight(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), timezone), day: current + 1 };
}

/** Instant UTC d'une date/heure locale (dans le fuseau donné). */
export function zonedTime(y: number, m: number, d: number, h: number, min: number, timezone: string): Date {
  const guess = Date.UTC(y, m - 1, d, h, min, 0);
  let t = guess - tzOffsetMs(new Date(guess), timezone);
  t = guess - tzOffsetMs(new Date(t), timezone);
  return new Date(t);
}

/** Ouverture par défaut de la case bonus : 26 décembre à 14h30 (heure locale). */
export function defaultBonusAt(timezone: string, year: number): Date {
  return zonedTime(year, 12, 26, 14, 30, timezone);
}

/** Jours restant avant Noël (25 déc.) : 24 → "J-24"… 0 le jour même, null hors décembre / après Noël. */
export function daysToChristmas(timezone: string, now: Date = new Date()): number | null {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(now)
      .map((x) => [x.type, x.value])
  );
  if (Number(p.month) !== 12 || Number(p.day) > 25) return null;
  return 25 - Number(p.day);
}
