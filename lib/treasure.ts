import type { Calendar, TreasureStep } from "@prisma/client";

export const KEYS_NEEDED = 5;
/** Délais (minutes) avant de pouvoir demander un indice, sur l'étape en cours. */
export const HINT1_MIN = 8;
export const HINT2_MIN = 18;

export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function isCorrect(step: TreasureStep, answer: string): boolean {
  const a = norm(answer);
  if (!a) return false;
  return step.answers.split("|").some((x) => norm(x) === a);
}

/** Pénalité après erreurs : 3 erreurs d'affilée → 60 s, puis double à chaque nouvelle série (max 10 min). */
export function lockSeconds(wrong: number): number {
  if (wrong < 3 || wrong % 3 !== 0) return 0;
  return Math.min(600, 60 * 2 ** (wrong / 3 - 1));
}

export interface TreasureStepView {
  position: number;
  place: string;
  prompt: string;
  givesKey: boolean;
}

export interface TreasureDTO {
  enabled: boolean;
  intro: string;
  total: number;
  solved: number;
  keys: number;
  keysNeeded: number;
  finished: boolean;
  /** étapes résolues (lieu + énoncé) */
  done: TreasureStepView[];
  /** étape en cours */
  current: (TreasureStepView & { hint1: string | null; hint2: string | null; hint1At: string; hint2At: string }) | null;
  lockUntil: string | null;
  final: string | null;
  startedAt: string | null;
  finishedAt: string | null;
}

export function treasureView(cal: Calendar & { treasureSteps: TreasureStep[] }): TreasureDTO {
  const steps = [...cal.treasureSteps].sort((a, b) => a.position - b.position);
  const total = steps.length;
  const solved = Math.min(cal.treasureSolved, total);
  const finished = total > 0 && solved >= total;
  const view = (s: TreasureStep): TreasureStepView => ({ position: s.position, place: s.place, prompt: s.prompt, givesKey: s.givesKey });
  const cur = !finished ? steps[solved] : undefined;
  const since = (cal.treasureStepSince ?? new Date()).getTime();
  const h1 = new Date(since + cal.treasureHint1Min * 60000);
  const h2 = new Date(since + cal.treasureHint2Min * 60000);
  const now = Date.now();
  return {
    enabled: cal.treasureEnabled,
    intro: cal.treasureIntro,
    total,
    solved,
    keys: steps.slice(0, solved).filter((s) => s.givesKey).length,
    keysNeeded: KEYS_NEEDED,
    finished,
    done: steps.slice(0, solved).map(view),
    current: cur
      ? {
          ...view(cur),
          hint1: cur.hint1 && now >= h1.getTime() ? cur.hint1 : null,
          hint2: cur.hint2 && now >= h2.getTime() ? cur.hint2 : null,
          hint1At: h1.toISOString(),
          hint2At: h2.toISOString(),
        }
      : null,
    lockUntil: cal.treasureLockUntil && cal.treasureLockUntil.getTime() > now ? cal.treasureLockUntil.toISOString() : null,
    final: finished ? cal.treasureFinal : null,
    startedAt: cal.treasureStartedAt ? cal.treasureStartedAt.toISOString() : null,
    finishedAt: cal.treasureFinishedAt ? cal.treasureFinishedAt.toISOString() : null,
  };
}

export const DEFAULT_STEPS: { place: string; prompt: string; answers: string; hint1: string; hint2: string; givesKey: boolean }[] = [
  { place: "La clairière des échos", prompt: "Je n'ai ni bouche ni oreilles, pourtant je te réponds toujours quand tu cries dans la montagne. Qui suis-je ?", answers: "écho|echo|l'écho", hint1: "Ça se répète…", hint2: "Un mot de 4 lettres qui commence par E.", givesKey: false },
  { place: "Le vieux pont", prompt: "J'ai 24 cases et tu en ouvres une par jour. Tu en as ouvert 7. Multiplie par 2 le nombre de cases restantes, puis ajoute 3. Quel est le résultat ?", answers: "37", hint1: "24 − 7 = ?", hint2: "17 × 2 + 3.", givesKey: true },
  { place: "La forêt des murmures", prompt: "Plus il y en a, moins tu vois. Qu'est-ce que c'est ?", answers: "obscurité|obscurite|noir|ténèbres|tenebres|nuit|le noir|brouillard", hint1: "Pense à ce qui arrive quand on éteint la lumière.", hint2: "Quand il y en a beaucoup, on ne voit plus rien : c'est le …", givesKey: false },
  { place: "La grotte aux reflets", prompt: "Remets les lettres dans l'ordre pour trouver ce que l'on accroche dans un sapin : B O U L E", answers: "boule|une boule|la boule", hint1: "Ça brille et c'est rond.", hint2: "5 lettres, la 1ʳᵉ est un B.", givesKey: true },
  { place: "Le village endormi", prompt: "Je suis un nombre à deux chiffres. Mes chiffres font 9 une fois additionnés, et si on les inverse j'augmente de 27. Qui suis-je ?", answers: "36", hint1: "Les deux chiffres s'additionnent pour faire 9 (3+6, 4+5…).", hint2: "Inverser 36 donne 63, soit 27 de plus.", givesKey: true },
  { place: "La rivière gelée", prompt: "Quel est le mot qui s'écrit toujours mal ?", answers: "mal|le mot mal|mal écrit|incorrectement|incorrect", hint1: "C'est une blague : lis la question lentement.", hint2: "Le mot qu'on écrit toujours « mal »… c'est le mot « mal ».", givesKey: false },
  { place: "La montagne du phare", prompt: "Je commence la nuit, je finis le matin, et je suis au milieu de la minute. Qui suis-je ?", answers: "n|la lettre n|lettre n", hint1: "Regarde les LETTRES des mots.", hint2: "Nuit commence par N, matin finit par N, minute a un N au milieu.", givesKey: true },
  { place: "L'île du coffre", prompt: "Dernière épreuve : combien de clés as-tu récupérées au total ? Écris le chiffre.", answers: "5|cinq", hint1: "Compte les clés en haut de l'écran.", hint2: "Il en faut autant pour ouvrir le coffre.", givesKey: true },
];
