export type BoxType = "NOTE" | "PHOTO" | "VOICE" | "SCRATCH" | "MUSIC";
export type Plan = "FREE_DRAFT" | "ESSENTIAL" | "PREMIUM";

export const BOX_TYPES: BoxType[] = ["NOTE", "PHOTO", "VOICE", "SCRATCH", "MUSIC"];

export const TYPE_LABELS: Record<BoxType, string> = {
  NOTE: "Mot doux",
  PHOTO: "Photo",
  VOICE: "Vocal",
  SCRATCH: "À gratter",
  MUSIC: "Musique",
};

export interface BoxItem {
  type: BoxType;
  title: string | null;
  message: string | null;
  mediaUrl: string | null;
  musicLink: string | null;
}

export interface DayBoxDTO {
  dayNumber: number;
  type: BoxType;
  title: string | null;
  message: string | null;
  mediaUrl: string | null;
  musicLink: string | null;
  /** deuxième contenu de la même case (optionnel) */
  second: BoxItem | null;
  isOpened: boolean;
  locked: boolean;
}

export interface CalendarDTO {
  slug: string;
  recipientName: string;
  senderName: string;
  timezone: string;
  plan: Plan;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  currentDay: number; // 0 = avant décembre, 1..24
  /** prochain déblocage (ISO) et numéro de la case ; null si simulation / tout débloqué */
  nextUnlockAt: string | null;
  nextUnlockDay: number | null;
  preview: boolean;
  simulated: boolean;
  editable: boolean;
  /** token d'édition valide présent (le créateur) */
  owner: boolean;
  days: DayBoxDTO[];
}

export const PRICES = { ESSENTIAL: "4,99 €", PREMIUM: "7,99 €" } as const;

export const TIMEZONES = [
  "Europe/Paris",
  "Europe/Brussels",
  "Europe/Zurich",
  "Europe/London",
  "America/Montreal",
  "America/New_York",
  "America/Los_Angeles",
  "Africa/Casablanca",
  "Africa/Abidjan",
  "Indian/Reunion",
  "America/Martinique",
  "Pacific/Noumea",
];
