import type { Calendar, DayBox } from "@prisma/client";
import type { CalendarDTO, Plan, DayBoxDTO } from "./types";
import { currentAdventDay, nextUnlock, simulationAllowed } from "./dates";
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
    days,
  };
}

export function parseSimulate(v: string | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(31, Math.floor(n)));
}
