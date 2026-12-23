import type { Calendar, DayBox } from "@prisma/client";
import type { BonusDTO, CalendarDTO, Design, Plan, DayBoxDTO } from "./types";
import { currentAdventDay, daysToChristmas, defaultBonusAt, nextUnlock, simulationAllowed } from "./dates";
import { boxDTO } from "./box";

export interface ViewOpts {
  /** token d'édition valide fourni */
  isOwner: boolean;
  /** mode prévisualisation (requiert isOwner) */
  preview: boolean;
  /** simulation de jour (0..31) ou null */
  simulate: number | null;
  /** le créateur (token valide) peut simuler une date */
  canSimulate: boolean;
}

export function bonusOpensAt(cal: Calendar): Date {
  return cal.bonusAt ?? defaultBonusAt(cal.timezone, cal.createdAt.getFullYear());
}

/** La case bonus est-elle débloquée pour cette vue ? (réel : à l'heure dite ; simulation : à partir du 26.) */
export function bonusUnlocked(cal: Calendar, opts: ViewOpts): boolean {
  if (opts.simulate !== null && opts.canSimulate && simulationAllowed()) return opts.simulate >= 26;
  if (opts.preview && opts.isOwner) return true;
  return Date.now() >= bonusOpensAt(cal).getTime();
}

export function effectiveDay(cal: Calendar, opts: ViewOpts): { day: number; simulated: boolean } {
  if (opts.simulate !== null && opts.canSimulate && simulationAllowed()) {
    return { day: Math.max(0, Math.min(24, opts.simulate)), simulated: true };
  }
  if (opts.preview && opts.isOwner) return { day: 24, simulated: false };
  return { day: currentAdventDay(cal.timezone, cal.createdAt), simulated: false };
}

/** Sérialise le calendrier ; masque côté serveur tout contenu des cases futures. */
export function serializeCalendar(cal: Calendar & { days: DayBox[] }, opts: ViewOpts): CalendarDTO {
  const { day: currentDay, simulated } = effectiveDay(cal, opts);
  const editorMode = opts.isOwner && !opts.preview;

  const days: DayBoxDTO[] = [...cal.days]
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((d) => boxDTO(d, !editorMode && d.dayNumber > currentDay));

  const editorMode2 = editorMode;
  const unlocked = bonusUnlocked(cal, opts);
  const bonus: BonusDTO | null = cal.bonusEnabled
    ? {
        enabled: true,
        opensAt: bonusOpensAt(cal).toISOString(),
        unlocked,
        needsWord: cal.bonusNeedsWord,
        opened: cal.bonusOpened,
        title: (unlocked && (!cal.bonusNeedsWord || opts.preview)) || editorMode2 ? cal.bonusTitle : null,
        message: (unlocked && (!cal.bonusNeedsWord || opts.preview)) || editorMode2 ? cal.bonusMessage : null,
      }
    : editorMode2
      ? { enabled: false, opensAt: bonusOpensAt(cal).toISOString(), unlocked: false, needsWord: cal.bonusNeedsWord, opened: false, title: cal.bonusTitle, message: cal.bonusMessage }
      : null;

  const next = simulated || (opts.preview && opts.isOwner) || editorMode ? null : nextUnlock(cal.timezone, cal.createdAt);

  return {
    slug: cal.slug,
    recipientName: cal.recipientName,
    senderName: cal.senderName,
    timezone: cal.timezone,
    plan: cal.plan as Plan,
    status: cal.status as "DRAFT" | "PUBLISHED",
    publishedAt: cal.publishedAt ? cal.publishedAt.toISOString() : null,
    currentDay,
    nextUnlockAt: next ? next.at.toISOString() : null,
    nextUnlockDay: next ? next.day : null,
    preview: opts.preview && opts.isOwner,
    simulated,
    editable: editorMode,
    owner: opts.canSimulate,
    defaultDesign: (cal.defaultDesign as Design) ?? "classic",
    daysToChristmas: simulated ? (currentDay === 0 ? null : 25 - currentDay) : daysToChristmas(cal.timezone),
    bonus,
    treasureEnabled: cal.treasureEnabled,
    days,
  };
}

export function parseSimulate(v: string | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(31, Math.floor(n)));
}
