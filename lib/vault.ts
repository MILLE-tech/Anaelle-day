import type { Calendar, VaultExo } from "@prisma/client";
import { norm } from "./treasure";
import { rng } from "./order";

/** Lettres (A-Z, sans accents) d'un mot : "Étoile" → ["E","T","O","I","L","E"]. */
export function letters(word: string): string[] {
  return norm(word).replace(/ /g, "").toUpperCase().split("").filter(Boolean);
}

export const sameWord = (a: string, b: string) => !!norm(a) && norm(a).replace(/ /g, "") === norm(b).replace(/ /g, "");

/** Ordre d'affichage des exercices : mélangé de façon stable (graine = slug). */
export function shuffledIds(seed: string, exos: VaultExo[]): VaultExo[] {
  const arr = [...exos].sort((a, b) => a.position - b.position);
  const r = rng(`vault-${seed}`);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface VaultView {
  total: number;
  solved: number;
  /** exercices dans le désordre ; la lettre n'est révélée qu'une fois résolu */
  exos: { id: string; prompt: string; hint: string; kind: string; data: string; solved: boolean; letter: string | null }[];
  finalOk: boolean;
}

export function vaultView(cal: Calendar & { vaultExos: VaultExo[] }): VaultView {
  const L = letters(cal.vaultWord);
  const solvedSet = new Set(cal.vaultSolved.split(",").filter(Boolean));
  const sorted = [...cal.vaultExos].sort((a, b) => a.position - b.position);
  const exos = shuffledIds(cal.slug, cal.vaultExos).map((e) => {
    const done = solvedSet.has(e.id);
    const idx = sorted.findIndex((x) => x.id === e.id);
    return { id: e.id, prompt: e.prompt, hint: e.hint, kind: e.kind, data: e.data, solved: done, letter: done ? L[idx] ?? "?" : null };
  });
  return { total: exos.length, solved: exos.filter((e) => e.solved).length, exos, finalOk: cal.vaultFinalOk };
}
