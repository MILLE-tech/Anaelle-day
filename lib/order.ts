/** Mélange déterministe (par calendrier) de 1..24 où deux numéros consécutifs ne sont jamais voisins
 *  (horizontalement ou verticalement) dans les grilles à 3, 4 et 6 colonnes. */
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function conflicts(arr: number[], cols: number): number {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    if ((i + 1) % cols !== 0 && i + 1 < arr.length && Math.abs(arr[i] - arr[i + 1]) === 1) c++;
    if (i + cols < arr.length && Math.abs(arr[i] - arr[i + cols]) === 1) c++;
  }
  return c;
}

function score(a: number[]) {
  return conflicts(a, 3) + conflicts(a, 4) + conflicts(a, 6);
}

export function seededOrder(seed: string): number[] {
  const rnd = rng(seed);
  const arr = Array.from({ length: 24 }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Réparation locale : échanges aléatoires acceptés s'ils ne dégradent pas le score.
  let cur = score(arr);
  for (let it = 0; it < 200000 && cur > 0; it++) {
    const a = Math.floor(rnd() * 24);
    const b = Math.floor(rnd() * 24);
    if (a === b) continue;
    [arr[a], arr[b]] = [arr[b], arr[a]];
    const sc = score(arr);
    if (sc <= cur) cur = sc;
    else [arr[a], arr[b]] = [arr[b], arr[a]];
  }
  return arr;
}
