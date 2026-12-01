import type { Calendar, DayBox } from "@prisma/client";
import type { CalendarDTO, BoxType, Plan, DayBoxDTO } from "./types";
import { currentAdventDay, simulationAllowed } from "./dates";

export interface ViewOpts {
  /** token d'édition valide fourni */
  isOwner: boolean;
  /** mode prévisualisation (requiert isOwner) */
  preview: boolean;
  /** simulation de jour (0..31) ou null */
  simulate: number | null;
}

export function effectiveDay(cal: Calendar, opts: ViewOpts): { day: number; simulated: boolean } {
  if (opts.simulate !== null && simulationAllowed()) {
    return { day: Math.max(0, Math.min(24, opts.simulate)), simulated: true };
  }
  if (opts.preview && opts.isOwner) return { day: 24, simulated: false };
  return { day: currentAdventDay(cal.timezone, cal.createdAt), simulated: false };
}

/** Sérialise le calendrier ; masque côté serveur tout contenu des cases futures. */
export function serializeCalendar(cal: Calendar & { days: DayBox[] }, opts: ViewOpts): CalendarDTO {
  const { day: currentDay, simulated } = effectiveDay(cal, opts);
  const editorMode = opts.isOwner && !opts.preview;
  const premium = cal.plan === "PREMIUM";

  const days: DayBoxDTO[] = [...cal.days]
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((d) => {
      const locked = !editorMode && d.dayNumber > currentDay;
      if (locked) {
        return {
          dayNumber: d.dayNumber,
          type: d.type as BoxType,
          title: null,
          message: null,
          mediaUrl: null,
          musicLink: null,
          isOpened: false,
          locked: true,
        };
      }
      // La musique est une option Premium : hors édition, on masque le lien sinon.
      const hideMusic = !editorMode && !premium;
      return {
        dayNumber: d.dayNumber,
        type: d.type as BoxType,
        title: d.title,
        message: d.message,
        mediaUrl: d.mediaUrl,
        musicLink: hideMusic ? null : d.musicLink,
        isOpened: d.isOpened,
        locked: false,
      };
    });

  return {
    slug: cal.slug,
    recipientName: cal.recipientName,
    senderName: cal.senderName,
    timezone: cal.timezone,
    plan: cal.plan as Plan,
    status: cal.status as "DRAFT" | "PUBLISHED",
    publishedAt: cal.publishedAt ? cal.publishedAt.toISOString() : null,
    currentDay,
    preview: opts.preview && opts.isOwner,
    simulated,
    editable: editorMode,
    days,
  };
}

export function parseSimulate(v: string | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(31, Math.floor(n)));
}
