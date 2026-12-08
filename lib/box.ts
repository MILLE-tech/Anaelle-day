import type { DayBox } from "@prisma/client";
import type { BoxType, DayBoxDTO } from "./types";

/** Transforme une ligne DayBox en DTO. Si `locked`, tout le contenu (1er et 2e) est supprimé. */
export function boxDTO(d: DayBox, locked: boolean): DayBoxDTO {
  if (locked) {
    return {
      dayNumber: d.dayNumber,
      type: d.type as BoxType,
      title: null,
      message: null,
      mediaUrl: null,
      musicLink: null,
      second: null,
      isOpened: false,
      locked: true,
      hint: d.hint,
      reply: null,
      repliedAt: null,
    };
  }
  return {
    dayNumber: d.dayNumber,
    type: d.type as BoxType,
    title: d.title,
    message: d.message,
    mediaUrl: d.mediaUrl,
    musicLink: d.musicLink,
    second: d.type2
      ? { type: d.type2 as BoxType, title: d.title2, message: d.message2, mediaUrl: d.mediaUrl2, musicLink: d.musicLink2 }
      : null,
    isOpened: d.isOpened,
    locked: false,
    hint: d.hint,
    reply: d.reply || null,
    repliedAt: d.repliedAt ? d.repliedAt.toISOString() : null,
  };
}
